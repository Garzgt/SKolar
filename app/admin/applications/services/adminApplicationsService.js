"use server";

import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import { notifyUser } from "@/shared/services/notificationService";
import { logAuditEvent } from "@/shared/services/auditLogService";
import { requireRole, ROLE } from "@/shared/lib/auth";
import { DOCUMENT_TYPES } from "@/shared/lib/constants";

const APPLICATION_STATUSES = [
  "pending_review",
  "needs_reupload",
  "for_interview",
  "approved",
  "rejected",
];
const DOCUMENT_STATUSES = ["verified", "needs_reupload"];
const SIGNED_URL_TTL_SECONDS = 60 * 60;

// So the Chairman can tell, straight from the Audit Log, whose application
// or document a Kagawad's decision was actually about - not just an opaque
// row id.
function applicantName(profile) {
  if (!profile) return undefined;
  return [profile.first_name, profile.last_name].filter(Boolean).join(" ") || undefined;
}

export async function getApplicationsList({ status } = {}) {
  await connection();
  const supabase = await createClient();

  let query = supabase
    .from("applications")
    .select(
      "id, status, school, course, year_level, submitted_at, profiles(first_name, last_name), application_periods(school_year, semester)"
    )
    .order("submitted_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data } = await query;
  return data ?? [];
}

export async function getApplicationDetail(id) {
  await connection();
  const supabase = await createClient();

  const { data: application } = await supabase
    .from("applications")
    .select(
      "*, profiles(first_name, middle_name, last_name, birthdate, sex, address, contact_no, guardian_name, guardian_contact), application_periods(school_year, semester, stipend_amount, require_gwa, min_gwa)"
    )
    .eq("id", id)
    .maybeSingle();

  if (!application) {
    return { application: null, documents: [] };
  }

  const { data: docs } = await supabase
    .from("documents")
    .select("id, doc_type, file_path, status, admin_note, uploaded_at")
    .eq("application_id", id);

  const documents = await Promise.all(
    (docs ?? []).map(async (doc) => {
      const { data: signed } = await supabase.storage
        .from("documents")
        .createSignedUrl(doc.file_path, SIGNED_URL_TTL_SECONDS);
      return { ...doc, viewUrl: signed?.signedUrl ?? null };
    })
  );

  return { application, documents };
}

export async function verifyDocument({ documentId, status, adminNote }) {
  const supabase = await createClient();
  const { user, error: authError } = await requireRole(supabase, [ROLE.CHAIRMAN, ROLE.KAGAWAD]);
  if (authError) return { error: "You don't have permission to do this." };

  if (!DOCUMENT_STATUSES.includes(status)) {
    return { error: "Invalid document status." };
  }

  const { data: docRow } = await supabase
    .from("documents")
    .select("doc_type, applications(user_id, profiles(first_name, last_name))")
    .eq("id", documentId)
    .single();

  const { error } = await supabase
    .from("documents")
    .update({
      status,
      admin_note: status === "needs_reupload" ? adminNote?.trim() || null : null,
    })
    .eq("id", documentId);

  if (error) {
    console.error("[adminApplicationsService] Failed to update document:", error);
    return { error: "Something went wrong updating the document. Please try again." };
  }

  const recipientId = docRow?.applications?.user_id;
  if (recipientId) {
    const label = DOCUMENT_TYPES.find((t) => t.key === docRow.doc_type)?.label ?? "document";
    const trimmedNote = adminNote?.trim();
    await notifyUser(
      recipientId,
      status === "verified"
        ? { title: "Document Verified", message: `Your ${label} has been verified.` }
        : {
            title: "Document Needs Re-upload",
            message: `Your ${label} needs to be re-uploaded.${trimmedNote ? ` Reason: ${trimmedNote}` : ""}`,
          }
    );
  }

  await logAuditEvent({
    actorId: user.id,
    action: "document.verify",
    targetTable: "documents",
    targetId: documentId,
    details: {
      status,
      docType: docRow?.doc_type,
      applicant: applicantName(docRow?.applications?.profiles),
    },
  });

  return { error: null };
}

function formatInterviewDate(iso) {
  return new Date(iso).toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function buildApplicationNotification(status, { remarks, interviewAt }) {
  switch (status) {
    case "approved":
      return {
        title: "Application Approved",
        message: "Congratulations! Your scholarship application has been approved.",
      };
    case "rejected":
      return {
        title: "Application Rejected",
        message: `Your application was not approved.${remarks ? ` Reason: ${remarks}` : ""}`,
      };
    case "needs_reupload":
      return {
        title: "Documents Needed",
        message: "One or more of your documents need to be re-uploaded. Please check the Documents page.",
      };
    case "for_interview":
      return {
        title: "Interview Scheduled",
        message: interviewAt
          ? `You've been scheduled for an interview on ${formatInterviewDate(interviewAt)}.`
          : "You've been scheduled for an interview. Check your application for details.",
      };
    default:
      return null;
  }
}

export async function decideApplication({ applicationId, status, remarks, interviewAt }) {
  const supabase = await createClient();
  const { user, error: authError } = await requireRole(supabase, [ROLE.CHAIRMAN, ROLE.KAGAWAD]);
  if (authError) return { error: "You don't have permission to do this." };

  if (!APPLICATION_STATUSES.includes(status)) {
    return { error: "Invalid status." };
  }

  const { data: existingApp } = await supabase
    .from("applications")
    .select("user_id, profiles(first_name, last_name)")
    .eq("id", applicationId)
    .single();

  const payload = { status };

  if (status === "for_interview") {
    if (!interviewAt) {
      return { error: "Please set an interview date and time." };
    }
    payload.interview_at = new Date(interviewAt).toISOString();
  }

  if (status === "rejected") {
    if (!remarks?.trim()) {
      return { error: "Please provide a reason for rejection." };
    }
    payload.remarks = remarks.trim();
  }

  if (status === "approved" || status === "rejected") {
    payload.decided_at = new Date().toISOString();
  }

  const { error } = await supabase.from("applications").update(payload).eq("id", applicationId);

  if (error) {
    console.error("[adminApplicationsService] Failed to update application:", error);
    return { error: "Something went wrong updating the application. Please try again." };
  }

  if (existingApp?.user_id) {
    const notif = buildApplicationNotification(status, {
      remarks: payload.remarks,
      interviewAt: payload.interview_at,
    });
    if (notif) await notifyUser(existingApp.user_id, notif);
  }

  await logAuditEvent({
    actorId: user.id,
    action: "application.decide",
    targetTable: "applications",
    targetId: applicationId,
    details: { status, applicant: applicantName(existingApp?.profiles) },
  });

  return { error: null };
}

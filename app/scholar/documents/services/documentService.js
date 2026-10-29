"use server";

import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import { DOCUMENT_TYPES, getRequiredDocumentTypes, calculateAge } from "@/shared/lib/constants";

const DOCUMENT_TYPE_KEYS = new Set(DOCUMENT_TYPES.map((t) => t.key));
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const SIGNED_URL_TTL_SECONDS = 60 * 60;

export async function getDocumentsData() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: application }, { data: profile }] = await Promise.all([
    supabase
      .from("applications")
      .select("id, status, application_periods(require_gwa)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("profiles").select("birthdate").eq("id", user.id).single(),
  ]);

  if (!application) {
    return { application: null, documents: [], requiredTypes: DOCUMENT_TYPES };
  }

  const requiredTypes = getRequiredDocumentTypes({
    age: calculateAge(profile?.birthdate),
    requireGwa: application.application_periods?.require_gwa,
  });

  const { data: docs } = await supabase
    .from("documents")
    .select("id, doc_type, file_path, status, admin_note, uploaded_at")
    .eq("application_id", application.id);

  const documents = await Promise.all(
    (docs ?? []).map(async (doc) => {
      const { data: signed } = await supabase.storage
        .from("documents")
        .createSignedUrl(doc.file_path, SIGNED_URL_TTL_SECONDS);
      return { ...doc, viewUrl: signed?.signedUrl ?? null };
    })
  );

  return { application, documents, requiredTypes };
}

export async function uploadDocument(formData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be logged in." };
  }

  const file = formData.get("file");
  const docType = formData.get("docType");
  const applicationId = formData.get("applicationId");

  if (!file || typeof file === "string") {
    return { error: "No file selected." };
  }
  if (!DOCUMENT_TYPE_KEYS.has(docType)) {
    return { error: "Invalid document type." };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { error: "File is too large. Max size is 5MB." };
  }
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return { error: "Only JPG, PNG, WEBP, or PDF files are allowed." };
  }

  const { data: application } = await supabase
    .from("applications")
    .select("id")
    .eq("id", applicationId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!application) {
    return { error: "Application not found." };
  }

  const path = `${user.id}/${applicationId}/${docType}`;

  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(path, file, { upsert: true, contentType: file.type });

  if (uploadError) {
    console.error("[documentService] Failed to upload file:", uploadError);
    return { error: "Something went wrong uploading your file. Please try again." };
  }

  const { data: existing } = await supabase
    .from("documents")
    .select("id")
    .eq("application_id", applicationId)
    .eq("doc_type", docType)
    .maybeSingle();

  const now = new Date().toISOString();

  if (existing) {
    // A replacement is an unreviewed file until the admin looks at it again -
    // without resetting these, fixing a "Needs Re-upload" file kept showing
    // that same status and stale note (looked like the fix silently failed),
    // and replacing an already-Verified file kept the green badge on
    // content nobody had actually reviewed yet.
    const { error: updateError } = await supabase
      .from("documents")
      .update({ file_path: path, uploaded_at: now, status: "uploaded", admin_note: null })
      .eq("id", existing.id);
    if (updateError) {
      console.error("[documentService] Failed to update document row:", updateError);
      return { error: "Something went wrong saving your document. Please try again." };
    }
  } else {
    const { error: insertError } = await supabase.from("documents").insert({
      application_id: applicationId,
      doc_type: docType,
      file_path: path,
      uploaded_at: now,
    });
    if (insertError) {
      console.error("[documentService] Failed to insert document row:", insertError);
      return { error: "Something went wrong saving your document. Please try again." };
    }
  }

  return { error: null };
}

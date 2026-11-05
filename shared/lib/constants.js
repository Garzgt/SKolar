export const ROLE = {
  CHAIRMAN: "super_admin",
  KAGAWAD: "kagawad",
  SCHOLAR: "applicant",
};

export const ADMIN_TIER_ROLES = [ROLE.CHAIRMAN, ROLE.KAGAWAD];

export const ROLE_LABEL = {
  [ROLE.CHAIRMAN]: "SK Chairman",
  [ROLE.KAGAWAD]: "SK Kagawad",
  [ROLE.SCHOLAR]: "Scholar",
};

export const PERIOD_STATUS = {
  OPEN: "open",
  UPCOMING: "upcoming",
  CLOSED: "closed",
  SLOTS_FULL: "slots_full",
};

export const PERIOD_STATUS_TONE = {
  [PERIOD_STATUS.OPEN]: "success",
  [PERIOD_STATUS.UPCOMING]: "warning",
  [PERIOD_STATUS.CLOSED]: "danger",
  [PERIOD_STATUS.SLOTS_FULL]: "danger",
};

export const PERIOD_STATUS_LABEL = {
  [PERIOD_STATUS.OPEN]: "Open",
  [PERIOD_STATUS.UPCOMING]: "Upcoming",
  [PERIOD_STATUS.CLOSED]: "Closed",
  [PERIOD_STATUS.SLOTS_FULL]: "Slots full",
};

export const APPLICATION_STATUS_TONE = {
  draft: "neutral",
  pending_review: "warning",
  needs_reupload: "warning",
  for_interview: "warning",
  approved: "success",
  rejected: "danger",
};

export const APPLICATION_STATUS_LABEL = {
  draft: "Draft",
  pending_review: "Pending Review",
  needs_reupload: "Needs Re-upload",
  for_interview: "For Interview",
  approved: "Approved",
  rejected: "Rejected",
};

// birth_cert intentionally isn't here - it's a valid doc_type at the
// database level (see the documents table's check constraint) for
// backward compatibility, but the landing page's Requirements checklist
// never asked for one, so it was never a real requirement.
export const DOCUMENT_TYPES = [
  { key: "valid_id", label: "Valid ID", hint: "Any government-issued ID with your photo." },
  { key: "voter_cert", label: "Voter's Certificate", hint: "Issued by COMELEC, if available." },
  {
    key: "coe_cor",
    label: "Certificate of Enrollment / COR",
    hint: "For the current school year.",
  },
  {
    key: "indigency",
    label: "Certificate of Indigency",
    hint: "Issued by Barangay Sta. Lucia.",
  },
  {
    key: "ewallet_qr",
    label: "E-wallet QR Code",
    hint: "Your GCash or Maya QR for stipend payout.",
  },
  { key: "photo", label: "2x2 ID Photo", hint: "Recent photo with a plain background." },
  { key: "report_card", label: "Report Card / Grade Slip", hint: "Your latest available grades." },
  {
    key: "guardian_consent",
    label: "Guardian Consent Form",
    hint: "Signed by your parent or guardian.",
  },
  {
    key: "guardian_id",
    label: "Guardian's Valid ID",
    hint: "Government-issued ID of your parent or guardian.",
  },
];

const GUARDIAN_DOC_KEYS = new Set(["guardian_consent", "guardian_id"]);

export function calculateAge(birthdateIso) {
  if (!birthdateIso) return null;
  const birth = new Date(`${birthdateIso}T00:00:00`);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}

// Mirrors exactly what the landing page's Requirements section promises:
// Report Card only while a period's GWA rule is on, guardian paperwork only
// for 15-17 year-olds. Everything else is required for every scholar. Used
// on the scholar's own Documents page, the submitted-application summary,
// and the admin review page, so all three always agree on the same count.
export function getRequiredDocumentTypes({ age, requireGwa }) {
  return DOCUMENT_TYPES.filter((doc) => {
    if (doc.key === "report_card") return Boolean(requireGwa);
    if (GUARDIAN_DOC_KEYS.has(doc.key)) return age != null && age >= 15 && age <= 17;
    return true;
  });
}

export const DOCUMENT_STATUS_CONFIG = {
  missing: { tone: "neutral", label: "Not uploaded" },
  uploaded: { tone: "warning", label: "Pending Review" },
  verified: { tone: "success", label: "Verified" },
  needs_reupload: { tone: "danger", label: "Needs Re-upload" },
};

// Human-readable labels for audit_logs.action strings. Falls back to the
// raw action string on the Audit Log page if a new action is ever added
// here without a label.
export const AUDIT_ACTION_LABEL = {
  "application.decide": "Decided an application",
  "document.verify": "Reviewed a document",
  "kagawad.invite": "Invited an SK Kagawad",
  "kagawad.deactivate": "Deactivated an SK Kagawad",
  "kagawad.reactivate": "Reactivated an SK Kagawad",
  "kagawad.delete": "Deleted an SK Kagawad",
  "settings.theme_color_update": "Changed the system theme color",
};

export const DISBURSEMENT_STATUS_CONFIG = {
  none: { tone: "neutral", label: "Not Disbursed" },
  pending: { tone: "warning", label: "Processing" },
  success: { tone: "success", label: "Paid" },
  failed: { tone: "danger", label: "Failed" },
};

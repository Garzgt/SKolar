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

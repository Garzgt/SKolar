import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import { createAdminClient } from "@/shared/lib/supabase/admin";
import { PERIOD_STATUS } from "@/shared/lib/constants";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function formatPeriodLabel(period) {
  return `${period.semester} ${period.school_year}`;
}

function formatDate(isoDate) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function pickFeaturedPeriod(periods) {
  if (periods.length === 0) return null;
  const today = todayIso();

  const active = periods.find((p) => p.open_date <= today && today <= p.close_date);
  if (active) return active;

  const upcoming = periods
    .filter((p) => p.open_date > today)
    .sort((a, b) => a.open_date.localeCompare(b.open_date))[0];
  if (upcoming) return upcoming;

  return periods[0];
}

async function buildStatusBanner(period) {
  if (!period) {
    return {
      status: PERIOD_STATUS.CLOSED,
      text: "No scholarship period has been announced yet. Watch for the next announcement.",
      slotsLeft: 0,
      slotsTotal: 0,
      applyEnabled: false,
    };
  }

  const today = todayIso();

  // Approved-slot counting needs to see every applicant's status, not just
  // the viewer's own rows - RLS on `applications` only grants that to
  // `is_super_admin()`, so a logged-out visitor (or a non-admin scholar)
  // would otherwise always get back a count of 0. The service-role client
  // bypasses RLS for this read-only, aggregate-only count.
  const admin = createAdminClient();
  const { count: approvedCount } = await admin
    .from("applications")
    .select("id", { count: "exact", head: true })
    .eq("period_id", period.id)
    .eq("status", "approved");

  const slotsLeft = Math.max(period.slots - (approvedCount ?? 0), 0);

  if (today < period.open_date) {
    return {
      status: PERIOD_STATUS.UPCOMING,
      text: `Applications open on ${formatDate(period.open_date)}.`,
      slotsLeft,
      slotsTotal: period.slots,
      applyEnabled: false,
    };
  }

  if (today > period.close_date) {
    return {
      status: PERIOD_STATUS.CLOSED,
      text: "Applications are closed. Watch for the next announcement.",
      slotsLeft,
      slotsTotal: period.slots,
      applyEnabled: false,
    };
  }

  if (slotsLeft <= 0) {
    return {
      status: PERIOD_STATUS.SLOTS_FULL,
      text: "All slots have been filled.",
      slotsLeft: 0,
      slotsTotal: period.slots,
      applyEnabled: false,
    };
  }

  const typeNote =
    period.type === "renewal"
      ? " This round is for renewing scholars only."
      : " This round is for new applicants only - already a scholar? Watch for the next renewal round.";

  return {
    status: PERIOD_STATUS.OPEN,
    text: `Applications are OPEN for ${formatPeriodLabel(period)}. Deadline: ${formatDate(
      period.close_date
    )}.${typeNote} ${slotsLeft} of ${period.slots} slots left.`,
    slotsLeft,
    slotsTotal: period.slots,
    applyEnabled: true,
  };
}

export async function getLandingPageData() {
  // Tells Next.js this data is genuinely request-time dependent (it reads
  // today's date), not a value that could be cached/prerendered.
  await connection();

  const supabase = await createClient();

  const [{ data: periods }, { data: announcements }] = await Promise.all([
    supabase.from("application_periods").select("*").order("open_date", { ascending: false }),
    supabase
      .from("announcements")
      .select("id, title, body, published_at")
      .eq("published", true)
      .order("published_at", { ascending: false })
      .limit(5),
  ]);

  const period = pickFeaturedPeriod(periods ?? []);
  const banner = await buildStatusBanner(period);

  return {
    period,
    banner,
    announcements: announcements ?? [],
  };
}

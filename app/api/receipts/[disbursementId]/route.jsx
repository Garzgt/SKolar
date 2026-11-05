import { renderToBuffer } from "@react-pdf/renderer";
import { createClient } from "@/shared/lib/supabase/server";
import { ReceiptDocument } from "@/shared/services/receiptPdf";

// Access control is just the normal session client + RLS, same as every
// other per-record read in this app - disbursements_select_own_or_admin
// already restricts a row to the owning scholar or the Chairman, so a
// non-owner's query here simply returns no row, not an error. Only a
// successful payout has a receipt - nothing else to download.
export async function GET(request, { params }) {
  const { disbursementId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return Response.json({ error: "You must be logged in." }, { status: 401 });
  }

  const { data: disbursement } = await supabase
    .from("disbursements")
    .select(
      "id, amount, status, released_at, applications(ewallet_type, ewallet_name, ewallet_number, school, course, year_level, profiles(first_name, middle_name, last_name), application_periods(school_year, semester))"
    )
    .eq("id", disbursementId)
    .eq("status", "success")
    .maybeSingle();

  if (!disbursement) {
    return Response.json({ error: "Receipt not available." }, { status: 404 });
  }

  const pdfBuffer = await renderToBuffer(<ReceiptDocument disbursement={disbursement} />);

  return new Response(pdfBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="SKolar-Receipt-${disbursement.id.slice(0, 8)}.pdf"`,
    },
  });
}

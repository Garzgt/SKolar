import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";

// Sized like an actual receipt slip, not a full A4 sheet with a tiny
// receipt floating in a sea of white space - a narrow, tall page that hugs
// the content. @react-pdf/renderer has no "auto height" page mode (content
// that overflows a fixed page just paginates), so this height is hand-fit
// to this exact layout: verified with a real render during development to
// land on a single page with only a small, intentional footer margin - if
// this layout's content ever grows, bump PAGE_HEIGHT up.
const PAGE_WIDTH = 320;
const PAGE_HEIGHT = 440;

const styles = StyleSheet.create({
  page: {
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    padding: 22,
    fontSize: 9,
    fontFamily: "Helvetica",
    color: "#0F172A",
  },
  brandRow: { flexDirection: "row", alignItems: "center", marginBottom: 3 },
  brandSk: {
    backgroundColor: "#FACC15",
    color: "#15296B",
    fontFamily: "Helvetica-Bold",
    fontSize: 15,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
  },
  brandOlar: { fontFamily: "Helvetica-Bold", fontSize: 15, color: "#1E3A8A", marginLeft: 2 },
  subtitle: { fontSize: 7.5, color: "#64748B", marginBottom: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: "#E2E8F0", marginVertical: 10 },
  sectionTitle: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 5,
  },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  label: { color: "#64748B", flexShrink: 0 },
  // flexShrink: 1 + a bounded maxWidth is required for Yoga (the layout
  // engine react-pdf uses) to actually constrain this box - its flex items
  // don't shrink by default. wordBreak: "break-all" is a safety net for any
  // unusually long single-word value (e.g. a long school name) so it stays
  // within the page instead of overflowing - though a value long enough to
  // need 3+ wrapped lines can still get clipped (react-pdf doesn't reliably
  // grow this row's height for that case), so any genuinely long opaque
  // value (like the old reference number) is better left off this layout
  // entirely rather than relied on to wrap cleanly.
  value: {
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
    textAlign: "right",
    flexShrink: 1,
    flexGrow: 0,
    maxWidth: 170,
    wordBreak: "break-all",
  },
  amountBox: {
    backgroundColor: "#DCFCE7",
    borderRadius: 6,
    paddingVertical: 12,
    alignItems: "center",
    marginVertical: 12,
  },
  amountLabel: { fontSize: 7.5, color: "#15803D", marginBottom: 3 },
  amountValue: { fontSize: 20, fontFamily: "Helvetica-Bold", color: "#15803D" },
  footer: { marginTop: 14, fontSize: 6.5, color: "#94A3B8", textAlign: "center", lineHeight: 1.5 },
});

// currencyDisplay: "code" (→ "PHP 5,000.00") instead of the default peso
// symbol - the standard Helvetica font @react-pdf/renderer uses has no ₱
// glyph (WinAnsi/Latin-1 only), so the symbol renders as a broken/overlapping
// character. ASCII-only avoids needing to embed a whole separate font just
// for one symbol.
function formatPeso(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    currencyDisplay: "code",
  }).format(amount);
}

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" });
}

function fullName(profile) {
  if (!profile) return "—";
  return [profile.first_name, profile.middle_name, profile.last_name].filter(Boolean).join(" ") || "—";
}

function Field({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || "—"}</Text>
    </View>
  );
}

export function ReceiptDocument({ disbursement }) {
  const application = disbursement.applications;
  const period = application?.application_periods;
  const profile = application?.profiles;

  return (
    <Document title={`SKolar Receipt ${disbursement.id}`}>
      <Page size={[PAGE_WIDTH, PAGE_HEIGHT]} style={styles.page}>
        <View style={styles.brandRow}>
          <Text style={styles.brandSk}>SK</Text>
          <Text style={styles.brandOlar}>olar</Text>
        </View>
        <Text style={styles.subtitle}>Official Stipend Disbursement Receipt</Text>

        <Field label="Receipt No." value={disbursement.id.slice(0, 8).toUpperCase()} />
        <Field label="Date Released" value={formatDate(disbursement.released_at)} />

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Scholar</Text>
        <Field label="Name" value={fullName(profile)} />
        <Field label="School" value={application?.school} />
        <Field label="Course / Year" value={[application?.course, application?.year_level].filter(Boolean).join(" • ")} />
        <Field label="Period" value={period ? `${period.semester} ${period.school_year}` : null} />

        <View style={styles.divider} />

        <View style={styles.amountBox}>
          <Text style={styles.amountLabel}>Amount Disbursed</Text>
          <Text style={styles.amountValue}>{formatPeso(disbursement.amount)}</Text>
        </View>

        <Text style={styles.sectionTitle}>Payment Details</Text>
        <Field label="E-wallet" value={application?.ewallet_type === "gcash" ? "GCash" : "Maya"} />
        <Field label="Account Name" value={application?.ewallet_name} />
        <Field label="Account Number" value={application?.ewallet_number} />

        <View style={styles.divider} />

        <Text style={styles.footer}>
          This receipt confirms the release of a scholarship stipend by the Sangguniang Kabataan of
          Barangay Sta. Lucia, Masantol, Pampanga, through the SKolar system.{"\n"}
          Generated {formatDate(new Date().toISOString())}.
        </Text>
      </Page>
    </Document>
  );
}

import styles from "./RequirementsChecklist.module.css";

const REQUIRED_DOCS = [
  { title: "Valid ID", detail: "National ID (PhilID / ePhilID / eGovPH) or School ID" },
  {
    title: "Barangay Voter's ID or Certification",
    detail: "Certificate of Residency instead, if not yet a registered voter",
  },
  {
    title: "Certificate of Enrollment / Registration",
    detail: "COE or COR for the current semester",
  },
  { title: "Barangay Certificate of Indigency", detail: "Proves financial need" },
  {
    title: "GCash or Maya QR code",
    detail: "With your mobile number clearly visible, for stipend payout",
  },
  { title: "1x1 or 2x2 ID photo", detail: "For your profile and identity checking" },
];

export default function RequirementsChecklist({ period }) {
  const requireGwa = period?.require_gwa;

  return (
    <section id="requirements" className={styles.section}>
      <div className={styles.inner}>
        <h2 className={styles.heading}>What you&apos;ll need</h2>
        <p className={styles.subheading}>
          Prepare these before you register so your application moves faster.
        </p>

        <div className={styles.grid}>
          {REQUIRED_DOCS.map((doc, index) => (
            <div key={doc.title} className={styles.card}>
              <span className={styles.number}>{index + 1}</span>
              <div>
                <h3 className={styles.cardTitle}>{doc.title}</h3>
                <p className={styles.cardDetail}>{doc.detail}</p>
              </div>
            </div>
          ))}
          {requireGwa && (
            <div className={`${styles.card} ${styles.cardHighlight}`}>
              <span className={styles.number}>!</span>
              <div>
                <h3 className={styles.cardTitle}>Report Card / Grades</h3>
                <p className={styles.cardDetail}>
                  Required while the minimum GWA rule is turned on for this period.
                </p>
              </div>
            </div>
          )}
        </div>

        <p className={styles.note}>
          Applicants aged 15–17 also need a signed Parent/Guardian Consent Form and the
          guardian&apos;s valid ID.
        </p>
      </div>
    </section>
  );
}

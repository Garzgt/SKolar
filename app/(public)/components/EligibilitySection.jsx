import styles from "./EligibilitySection.module.css";

const BASE_CRITERIA = [
  "You are a youth resident of Barangay Sta. Lucia, Masantol, Pampanga.",
  "You are currently enrolled for the semester (Certificate of Enrollment or Registration).",
  "You can present a Barangay Certificate of Indigency.",
];

function formatPeso(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function EligibilitySection({ period }) {
  const requireGwa = period?.require_gwa;
  const minGwa = period?.min_gwa;

  return (
    <section id="eligibility" className={styles.section}>
      <div className={styles.inner}>
        <p className={styles.about}>
          The SK Sta. Lucia Scholarship Program supports youth residents pursuing their studies
          {period ? ` with a stipend of ${formatPeso(period.stipend_amount)} per semester` : ""}
          , paid out directly to your GCash or Maya e-wallet.
        </p>

        <h2 className={styles.heading}>Am I eligible?</h2>
        <ul className={styles.list}>
          {BASE_CRITERIA.map((item) => (
            <li key={item} className={styles.item}>
              <span className={styles.check} aria-hidden="true">
                ✓
              </span>
              {item}
            </li>
          ))}
          {requireGwa && (
            <li className={`${styles.item} ${styles.highlight}`}>
              <span className={styles.check} aria-hidden="true">
                ✓
              </span>
              You have a General Weighted Average (GWA) of at least {minGwa} for the last
              semester.
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}

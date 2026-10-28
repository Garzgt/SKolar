import styles from "./ApplicantInfoCard.module.css";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function applicantName(profile) {
  if (!profile) return "Unknown applicant";
  return [profile.first_name, profile.middle_name, profile.last_name].filter(Boolean).join(" ");
}

export default function ApplicantInfoCard({ application }) {
  const profile = application.profiles;
  const period = application.application_periods;

  return (
    <div className={styles.card}>
      <h2 className={styles.name}>{applicantName(profile)}</h2>
      <p className={styles.subtext}>
        Applying for {period?.semester} {period?.school_year}
      </p>

      <div className={styles.grid}>
        <section className={styles.section}>
          <h3 className={styles.sectionHeading}>Personal</h3>
          <div className={styles.row}>
            <dt>Birthdate</dt>
            <dd>{formatDate(profile?.birthdate)}</dd>
          </div>
          <div className={styles.row}>
            <dt>Sex</dt>
            <dd className={styles.capitalize}>{profile?.sex || "—"}</dd>
          </div>
          <div className={styles.row}>
            <dt>Address</dt>
            <dd>{profile?.address || "—"}</dd>
          </div>
          <div className={styles.row}>
            <dt>Contact</dt>
            <dd>{profile?.contact_no || "—"}</dd>
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionHeading}>School</h3>
          <div className={styles.row}>
            <dt>School</dt>
            <dd>{application.school}</dd>
          </div>
          <div className={styles.row}>
            <dt>Course</dt>
            <dd>{application.course}</dd>
          </div>
          <div className={styles.row}>
            <dt>Year level</dt>
            <dd>{application.year_level}</dd>
          </div>
          {application.gwa && (
            <div className={styles.row}>
              <dt>GWA</dt>
              <dd>{application.gwa}</dd>
            </div>
          )}
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionHeading}>Guardian</h3>
          <div className={styles.row}>
            <dt>Name</dt>
            <dd>{profile?.guardian_name || "—"}</dd>
          </div>
          <div className={styles.row}>
            <dt>Contact</dt>
            <dd>{profile?.guardian_contact || "—"}</dd>
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionHeading}>E-wallet</h3>
          <div className={styles.row}>
            <dt>Provider</dt>
            <dd>{application.ewallet_type === "gcash" ? "GCash" : "Maya"}</dd>
          </div>
          <div className={styles.row}>
            <dt>Account name</dt>
            <dd>{application.ewallet_name}</dd>
          </div>
          <div className={styles.row}>
            <dt>Account number</dt>
            <dd>{application.ewallet_number}</dd>
          </div>
        </section>
      </div>
    </div>
  );
}

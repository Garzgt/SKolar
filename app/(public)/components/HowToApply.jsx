import styles from "./HowToApply.module.css";

const STEPS = [
  { title: "Register", detail: "Create an account and verify your email." },
  { title: "Fill out the form", detail: "Personal, school, family, and e-wallet details." },
  { title: "Upload documents", detail: "Submit clear copies of each requirement." },
  { title: "Wait for review", detail: "Track your status and attend an interview if scheduled." },
];

export default function HowToApply() {
  return (
    <section id="how-to-apply" className={styles.section}>
      <div className={styles.inner}>
        <h2 className={styles.heading}>How to apply</h2>
        <ol className={styles.steps}>
          {STEPS.map((step, index) => (
            <li key={step.title} className={styles.step}>
              <span className={styles.stepNumber}>{index + 1}</span>
              <div>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDetail}>{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

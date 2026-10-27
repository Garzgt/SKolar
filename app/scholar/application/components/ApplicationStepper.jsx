import styles from "./ApplicationStepper.module.css";

export default function ApplicationStepper({ steps, currentIndex }) {
  return (
    <ol className={styles.stepper}>
      {steps.map((step, index) => {
        const state =
          index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming";
        return (
          <li key={step.key} className={styles.step}>
            <span className={`${styles.circle} ${styles[state]}`}>
              {state === "done" ? "✓" : index + 1}
            </span>
            <span className={`${styles.label} ${state === "current" ? styles.labelActive : ""}`}>
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

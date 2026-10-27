import { PASSWORD_RULES } from "@/shared/lib/passwordRules";
import styles from "./PasswordStrengthMeter.module.css";

function strengthTone(metCount, total) {
  if (metCount === 0) return "empty";
  if (metCount < total / 2) return "weak";
  if (metCount < total) return "medium";
  return "strong";
}

export default function PasswordStrengthMeter({ password }) {
  const results = PASSWORD_RULES.map((rule) => ({ ...rule, met: rule.test(password) }));
  const metCount = results.filter((r) => r.met).length;
  const tone = strengthTone(metCount, PASSWORD_RULES.length);

  if (!password) return null;

  return (
    <div className={styles.wrap}>
      <div className={styles.bar}>
        {PASSWORD_RULES.map((rule, index) => (
          <span
            key={rule.label}
            className={`${styles.segment} ${index < metCount ? styles[tone] : ""}`}
          />
        ))}
      </div>

      <ul className={styles.checklist}>
        {results.map((rule) => (
          <li key={rule.label} className={rule.met ? styles.metItem : styles.unmetItem}>
            <span className={styles.checkIcon} aria-hidden="true">
              {rule.met ? "✓" : "○"}
            </span>
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

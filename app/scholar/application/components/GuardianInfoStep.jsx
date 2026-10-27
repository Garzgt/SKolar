import styles from "./StepForm.module.css";

export default function GuardianInfoStep({ register, errors }) {
  return (
    <div className={styles.grid}>
      <div className={`${styles.field} ${styles.fullRow}`}>
        <label className={styles.label} htmlFor="guardianName">
          Parent / Guardian name
        </label>
        <input
          id="guardianName"
          type="text"
          className={`${styles.input} ${errors.guardianName ? styles.inputError : ""}`}
          {...register("guardianName")}
        />
        {errors.guardianName && (
          <p className={styles.fieldError}>{errors.guardianName.message}</p>
        )}
      </div>

      <div className={`${styles.field} ${styles.fullRow}`}>
        <label className={styles.label} htmlFor="guardianContact">
          Parent / Guardian contact number
        </label>
        <input
          id="guardianContact"
          type="tel"
          placeholder="09XX XXX XXXX"
          className={`${styles.input} ${errors.guardianContact ? styles.inputError : ""}`}
          {...register("guardianContact")}
        />
        {errors.guardianContact && (
          <p className={styles.fieldError}>{errors.guardianContact.message}</p>
        )}
      </div>
    </div>
  );
}

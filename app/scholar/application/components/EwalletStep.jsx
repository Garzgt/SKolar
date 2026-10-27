import styles from "./StepForm.module.css";

export default function EwalletStep({ register, errors }) {
  return (
    <div className={styles.grid}>
      <div className={`${styles.field} ${styles.fullRow}`}>
        <label className={styles.label} htmlFor="ewalletType">
          E-wallet
        </label>
        <select
          id="ewalletType"
          className={`${styles.select} ${errors.ewalletType ? styles.inputError : ""}`}
          defaultValue=""
          {...register("ewalletType")}
        >
          <option value="" disabled>
            Select
          </option>
          <option value="gcash">GCash</option>
          <option value="maya">Maya</option>
        </select>
        {errors.ewalletType && <p className={styles.fieldError}>{errors.ewalletType.message}</p>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="ewalletName">
          Account name
        </label>
        <input
          id="ewalletName"
          type="text"
          className={`${styles.input} ${errors.ewalletName ? styles.inputError : ""}`}
          {...register("ewalletName")}
        />
        {errors.ewalletName && <p className={styles.fieldError}>{errors.ewalletName.message}</p>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="ewalletNumber">
          Account number
        </label>
        <input
          id="ewalletNumber"
          type="tel"
          placeholder="09XX XXX XXXX"
          className={`${styles.input} ${errors.ewalletNumber ? styles.inputError : ""}`}
          {...register("ewalletNumber")}
        />
        {errors.ewalletNumber && (
          <p className={styles.fieldError}>{errors.ewalletNumber.message}</p>
        )}
      </div>

      <p className={`${styles.hint} ${styles.fullRow}`}>
        You&apos;ll upload a screenshot of your e-wallet QR code on the Documents page after
        submitting this application.
      </p>
    </div>
  );
}

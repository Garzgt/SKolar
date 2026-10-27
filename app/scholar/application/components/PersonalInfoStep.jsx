import styles from "./StepForm.module.css";

export default function PersonalInfoStep({ register, errors }) {
  return (
    <div className={styles.grid}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="firstName">
          First name
        </label>
        <input
          id="firstName"
          type="text"
          className={`${styles.input} ${errors.firstName ? styles.inputError : ""}`}
          {...register("firstName")}
        />
        {errors.firstName && <p className={styles.fieldError}>{errors.firstName.message}</p>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="lastName">
          Last name
        </label>
        <input
          id="lastName"
          type="text"
          className={`${styles.input} ${errors.lastName ? styles.inputError : ""}`}
          {...register("lastName")}
        />
        {errors.lastName && <p className={styles.fieldError}>{errors.lastName.message}</p>}
      </div>

      <div className={`${styles.field} ${styles.fullRow}`}>
        <label className={styles.label} htmlFor="middleName">
          Middle name <span className={styles.hint}>(optional)</span>
        </label>
        <input id="middleName" type="text" className={styles.input} {...register("middleName")} />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="birthdate">
          Birthdate
        </label>
        <input
          id="birthdate"
          type="date"
          className={`${styles.input} ${errors.birthdate ? styles.inputError : ""}`}
          {...register("birthdate")}
        />
        {errors.birthdate && <p className={styles.fieldError}>{errors.birthdate.message}</p>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="sex">
          Sex
        </label>
        <select
          id="sex"
          className={`${styles.select} ${errors.sex ? styles.inputError : ""}`}
          defaultValue=""
          {...register("sex")}
        >
          <option value="" disabled>
            Select
          </option>
          <option value="female">Female</option>
          <option value="male">Male</option>
        </select>
        {errors.sex && <p className={styles.fieldError}>{errors.sex.message}</p>}
      </div>

      <div className={`${styles.field} ${styles.fullRow}`}>
        <label className={styles.label} htmlFor="address">
          Address (purok/street)
        </label>
        <input
          id="address"
          type="text"
          placeholder="e.g. Purok 3, Sta. Lucia, Masantol, Pampanga"
          className={`${styles.input} ${errors.address ? styles.inputError : ""}`}
          {...register("address")}
        />
        {errors.address && <p className={styles.fieldError}>{errors.address.message}</p>}
      </div>

      <div className={`${styles.field} ${styles.fullRow}`}>
        <label className={styles.label} htmlFor="contactNo">
          Contact number
        </label>
        <input
          id="contactNo"
          type="tel"
          placeholder="09XX XXX XXXX"
          className={`${styles.input} ${errors.contactNo ? styles.inputError : ""}`}
          {...register("contactNo")}
        />
        {errors.contactNo && <p className={styles.fieldError}>{errors.contactNo.message}</p>}
      </div>
    </div>
  );
}

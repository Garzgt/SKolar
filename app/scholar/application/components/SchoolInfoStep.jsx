import styles from "./StepForm.module.css";

export default function SchoolInfoStep({ register, errors, requireGwa, minGwa }) {
  return (
    <div className={styles.grid}>
      <div className={`${styles.field} ${styles.fullRow}`}>
        <label className={styles.label} htmlFor="school">
          School name
        </label>
        <input
          id="school"
          type="text"
          className={`${styles.input} ${errors.school ? styles.inputError : ""}`}
          {...register("school")}
        />
        {errors.school && <p className={styles.fieldError}>{errors.school.message}</p>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="course">
          Course / Strand
        </label>
        <input
          id="course"
          type="text"
          className={`${styles.input} ${errors.course ? styles.inputError : ""}`}
          {...register("course")}
        />
        {errors.course && <p className={styles.fieldError}>{errors.course.message}</p>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="yearLevel">
          Year level
        </label>
        <select
          id="yearLevel"
          className={`${styles.select} ${errors.yearLevel ? styles.inputError : ""}`}
          defaultValue=""
          {...register("yearLevel")}
        >
          <option value="" disabled>
            Select year level
          </option>
          <option value="1st Year">1st Year</option>
          <option value="2nd Year">2nd Year</option>
          <option value="3rd Year">3rd Year</option>
          <option value="4th Year">4th Year</option>
          <option value="5th Year">5th Year</option>
          <option value="6th Year">6th Year</option>
        </select>
        {errors.yearLevel && <p className={styles.fieldError}>{errors.yearLevel.message}</p>}
      </div>

      {requireGwa && (
        <div className={`${styles.field} ${styles.fullRow}`}>
          <label className={styles.label} htmlFor="gwa">
            GWA (last semester){" "}
            {minGwa && <span className={styles.hint}>— minimum {minGwa} required</span>}
          </label>
          <input
            id="gwa"
            type="text"
            inputMode="decimal"
            placeholder="e.g. 88"
            className={`${styles.input} ${errors.gwa ? styles.inputError : ""}`}
            {...register("gwa")}
          />
          {errors.gwa && <p className={styles.fieldError}>{errors.gwa.message}</p>}
        </div>
      )}
    </div>
  );
}

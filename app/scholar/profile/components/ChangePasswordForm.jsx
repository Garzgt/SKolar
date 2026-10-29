"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LockIcon } from "@/shared/components/Icons";
import Button from "@/shared/components/Button";
import PasswordStrengthMeter from "@/shared/components/PasswordStrengthMeter";
import { changePasswordSchema } from "../services/profileSchema";
import { changePassword } from "../services/profileService";
import styles from "./ChangePasswordForm.module.css";

export default function ChangePasswordForm() {
  const [serverError, setServerError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    mode: "onBlur",
    defaultValues: { currentPassword: "", newPassword: "", confirmNewPassword: "" },
  });

  const newPasswordValue = watch("newPassword") ?? "";

  const onSubmit = async (values) => {
    setServerError(null);
    setSaved(false);
    const result = await changePassword(values);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    setSaved(true);
    reset();
  };

  return (
    <form className={styles.card} onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2 className={styles.cardHeading}>Change Password</h2>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="currentPassword">
          Current password
        </label>
        <div className={styles.inputIconWrap}>
          <LockIcon className={styles.inputIcon} />
          <input
            id="currentPassword"
            type={showCurrent ? "text" : "password"}
            autoComplete="current-password"
            className={`${styles.input} ${styles.inputWithIcon} ${styles.inputWithToggle} ${
              errors.currentPassword ? styles.inputError : ""
            }`}
            {...register("currentPassword")}
          />
          <button
            type="button"
            className={styles.toggleVisibility}
            onClick={() => setShowCurrent((v) => !v)}
            aria-label={showCurrent ? "Hide password" : "Show password"}
          >
            {showCurrent ? "Hide" : "Show"}
          </button>
        </div>
        {errors.currentPassword && <p className={styles.fieldError}>{errors.currentPassword.message}</p>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="newPassword">
          New password
        </label>
        <div className={styles.inputIconWrap}>
          <LockIcon className={styles.inputIcon} />
          <input
            id="newPassword"
            type={showNew ? "text" : "password"}
            autoComplete="new-password"
            className={`${styles.input} ${styles.inputWithIcon} ${styles.inputWithToggle} ${
              errors.newPassword ? styles.inputError : ""
            }`}
            {...register("newPassword")}
          />
          <button
            type="button"
            className={styles.toggleVisibility}
            onClick={() => setShowNew((v) => !v)}
            aria-label={showNew ? "Hide password" : "Show password"}
          >
            {showNew ? "Hide" : "Show"}
          </button>
        </div>
        <PasswordStrengthMeter password={newPasswordValue} />
        {errors.newPassword && <p className={styles.fieldError}>{errors.newPassword.message}</p>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="confirmNewPassword">
          Confirm new password
        </label>
        <div className={styles.inputIconWrap}>
          <LockIcon className={styles.inputIcon} />
          <input
            id="confirmNewPassword"
            type={showNew ? "text" : "password"}
            autoComplete="new-password"
            className={`${styles.input} ${styles.inputWithIcon} ${
              errors.confirmNewPassword ? styles.inputError : ""
            }`}
            {...register("confirmNewPassword")}
          />
        </div>
        {errors.confirmNewPassword && (
          <p className={styles.fieldError}>{errors.confirmNewPassword.message}</p>
        )}
      </div>

      {serverError && (
        <p className={styles.serverError} role="alert">
          {serverError}
        </p>
      )}
      {saved && !serverError && (
        <p className={styles.successMessage} role="status">
          Your password has been changed.
        </p>
      )}

      <div className={styles.actions}>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Updating…" : "Update Password"}
        </Button>
      </div>
    </form>
  );
}

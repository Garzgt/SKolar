"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Button from "@/shared/components/Button";
import { MailIcon, LockIcon } from "@/shared/components/Icons";
import { registerSchema } from "../services/registerSchema";
import { registerApplicant } from "../services/registerService";
import PasswordStrengthMeter from "@/shared/components/PasswordStrengthMeter";
import styles from "./RegisterForm.module.css";

export default function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
  });

  const passwordValue = watch("password") ?? "";

  const onSubmit = async (values) => {
    setServerError(null);
    const result = await registerApplicant(values);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    const emailParam = `email=${encodeURIComponent(values.email)}`;
    const query = result.emailSendFailed ? `${emailParam}&emailFailed=1` : emailParam;
    router.push(`/verify-email?${query}`);
  };

  return (
    <>
      <h1 className={styles.heading}>Create your account</h1>
      <p className={styles.subtext}>Register to apply for the SK Sta. Lucia scholarship.</p>

      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && (
          <p className={styles.serverError} role="alert">
            {serverError}
          </p>
        )}

        <p className={styles.sectionLabel}>Personal details</p>

        <div className={styles.nameRow}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="firstName">
              First name
            </label>
            <input
              id="firstName"
              type="text"
              autoComplete="given-name"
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
              autoComplete="family-name"
              className={`${styles.input} ${errors.lastName ? styles.inputError : ""}`}
              {...register("lastName")}
            />
            {errors.lastName && <p className={styles.fieldError}>{errors.lastName.message}</p>}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="middleName">
            Middle name <span className={styles.optional}>(optional)</span>
          </label>
          <input
            id="middleName"
            type="text"
            autoComplete="additional-name"
            className={styles.input}
            {...register("middleName")}
          />
        </div>

        <p className={styles.sectionLabel}>Account details</p>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="email">
            Email address
          </label>
          <div className={styles.inputIconWrap}>
            <MailIcon className={styles.inputIcon} />
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={`${styles.input} ${styles.inputWithIcon} ${
                errors.email ? styles.inputError : ""
              }`}
              {...register("email")}
            />
          </div>
          {errors.email && <p className={styles.fieldError}>{errors.email.message}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="password">
            Password
          </label>
          <div className={styles.inputIconWrap}>
            <LockIcon className={styles.inputIcon} />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className={`${styles.input} ${styles.inputWithIcon} ${styles.inputWithToggle} ${
                errors.password ? styles.inputError : ""
              }`}
              {...register("password")}
            />
            <button
              type="button"
              className={styles.toggleVisibility}
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <PasswordStrengthMeter password={passwordValue} />
          {errors.password && <p className={styles.fieldError}>{errors.password.message}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="confirmPassword">
            Confirm password
          </label>
          <div className={styles.inputIconWrap}>
            <LockIcon className={styles.inputIcon} />
            <input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className={`${styles.input} ${styles.inputWithIcon} ${
                errors.confirmPassword ? styles.inputError : ""
              }`}
              {...register("confirmPassword")}
            />
          </div>
          {errors.confirmPassword && (
            <p className={styles.fieldError}>{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className={styles.footerText}>
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </>
  );
}

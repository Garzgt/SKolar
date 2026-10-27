"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Button from "@/shared/components/Button";
import { MailIcon, LockIcon } from "@/shared/components/Icons";
import { loginSchema } from "../services/loginSchema";
import { loginUser } from "../services/loginService";
import styles from "./LoginForm.module.css";

export default function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
  });

  const onSubmit = async (values) => {
    setServerError(null);
    const result = await loginUser(values);
    if (result.error) {
      if (result.needsVerification) {
        router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
        return;
      }
      setServerError(result.error);
      return;
    }
    router.push(result.redirectTo);
  };

  return (
    <>
      <h1 className={styles.heading}>Welcome back</h1>
      <p className={styles.subtext}>Log in to continue your SKolar application.</p>

      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && (
          <p className={styles.serverError} role="alert">
            {serverError}
          </p>
        )}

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
              autoComplete="current-password"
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
          {errors.password && <p className={styles.fieldError}>{errors.password.message}</p>}
        </div>

        <div className={styles.optionsRow}>
          <label className={styles.rememberRow}>
            <input type="checkbox" className={styles.checkbox} {...register("rememberMe")} />
            Remember me
          </label>
          <Link href="/forgot-password" className={styles.forgotLink}>
            Forgot password?
          </Link>
        </div>

        <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
          {isSubmitting ? "Logging in…" : "Log in"}
        </Button>
      </form>

      <p className={styles.footerText}>
        Don&apos;t have an account? <Link href="/register">Register</Link>
      </p>
    </>
  );
}

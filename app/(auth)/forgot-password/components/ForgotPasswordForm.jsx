"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import Button from "@/shared/components/Button";
import PasswordStrengthMeter from "@/shared/components/PasswordStrengthMeter";
import { MailIcon, LockIcon } from "@/shared/components/Icons";
import { requestCodeSchema, resetPasswordSchema } from "../services/forgotPasswordSchema";
import {
  requestPasswordReset,
  resendResetCode,
  resetPassword,
} from "../services/forgotPasswordService";
import styles from "./ForgotPasswordForm.module.css";

const RESEND_COOLDOWN_SECONDS = 5 * 60;

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState("request"); // request | reset | success
  const [email, setEmail] = useState("");
  const [serverError, setServerError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [resendState, setResendState] = useState("idle");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const requestForm = useForm({ resolver: zodResolver(requestCodeSchema) });
  const resetForm = useForm({ resolver: zodResolver(resetPasswordSchema), mode: "onBlur" });
  const newPasswordValue = resetForm.watch("newPassword") ?? "";

  const onRequestSubmit = async (values) => {
    setServerError(null);
    const result = await requestPasswordReset(values);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    setEmail(values.email);
    setStep("reset");
    setCooldown(RESEND_COOLDOWN_SECONDS);
  };

  const onResetSubmit = async (values) => {
    setServerError(null);
    const result = await resetPassword({ email, ...values });
    if (result.error) {
      setServerError(result.error);
      return;
    }
    setStep("success");
  };

  const handleResend = async () => {
    setResendState("sending");
    setServerError(null);
    const result = await resendResetCode({ email });
    if (result.error) {
      setServerError(result.error);
      setResendState("idle");
      return;
    }
    setResendState("sent");
    setCooldown(RESEND_COOLDOWN_SECONDS);
  };

  if (step === "success") {
    return (
      <div className={styles.centered}>
        <div className={styles.iconSuccess} aria-hidden="true">
          ✓
        </div>
        <h1 className={styles.heading}>Password updated</h1>
        <p className={styles.subtext}>
          Your password has been reset. You can now log in with your new password.
        </p>
        <Button variant="primary" fullWidth onClick={() => router.push("/login")}>
          Continue to Login
        </Button>
      </div>
    );
  }

  if (step === "reset") {
    return (
      <>
        <h1 className={styles.heading}>Reset your password</h1>
        <p className={styles.subtext}>
          Enter the 6-digit code sent to <strong>{email}</strong> and choose a new password.
        </p>

        <form className={styles.form} onSubmit={resetForm.handleSubmit(onResetSubmit)} noValidate>
          {serverError && (
            <p className={styles.serverError} role="alert">
              {serverError}
            </p>
          )}

          <div className={styles.field}>
            <label className={styles.label} htmlFor="code">
              Verification code
            </label>
            <input
              id="code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="000000"
              className={`${styles.input} ${styles.codeInput} ${
                resetForm.formState.errors.code ? styles.inputError : ""
              }`}
              {...resetForm.register("code")}
            />
            {resetForm.formState.errors.code && (
              <p className={styles.fieldError}>{resetForm.formState.errors.code.message}</p>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="newPassword">
              New password
            </label>
            <div className={styles.inputIconWrap}>
              <LockIcon className={styles.inputIcon} />
              <input
                id="newPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                className={`${styles.input} ${styles.inputWithIcon} ${styles.inputWithToggle} ${
                  resetForm.formState.errors.newPassword ? styles.inputError : ""
                }`}
                {...resetForm.register("newPassword")}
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
            <PasswordStrengthMeter password={newPasswordValue} />
            {resetForm.formState.errors.newPassword && (
              <p className={styles.fieldError}>{resetForm.formState.errors.newPassword.message}</p>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="confirmNewPassword">
              Confirm new password
            </label>
            <div className={styles.inputIconWrap}>
              <LockIcon className={styles.inputIcon} />
              <input
                id="confirmNewPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                className={`${styles.input} ${styles.inputWithIcon} ${
                  resetForm.formState.errors.confirmNewPassword ? styles.inputError : ""
                }`}
                {...resetForm.register("confirmNewPassword")}
              />
            </div>
            {resetForm.formState.errors.confirmNewPassword && (
              <p className={styles.fieldError}>
                {resetForm.formState.errors.confirmNewPassword.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={resetForm.formState.isSubmitting}
          >
            {resetForm.formState.isSubmitting ? "Resetting…" : "Reset password"}
          </Button>
        </form>

        <p className={styles.resendText}>
          Didn&apos;t get a code?{" "}
          {cooldown > 0 ? (
            <span>
              Resend in {Math.floor(cooldown / 60)}:{String(cooldown % 60).padStart(2, "0")}
            </span>
          ) : (
            <button
              type="button"
              className={styles.resendButton}
              onClick={handleResend}
              disabled={resendState === "sending"}
            >
              {resendState === "sending" ? "Sending…" : "Resend code"}
            </button>
          )}
        </p>
      </>
    );
  }

  return (
    <>
      <h1 className={styles.heading}>Forgot your password?</h1>
      <p className={styles.subtext}>
        Enter your email and we&apos;ll send you a code to reset your password.
      </p>

      <form className={styles.form} onSubmit={requestForm.handleSubmit(onRequestSubmit)} noValidate>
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
                requestForm.formState.errors.email ? styles.inputError : ""
              }`}
              {...requestForm.register("email")}
            />
          </div>
          {requestForm.formState.errors.email && (
            <p className={styles.fieldError}>{requestForm.formState.errors.email.message}</p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          fullWidth
          disabled={requestForm.formState.isSubmitting}
        >
          {requestForm.formState.isSubmitting ? "Sending…" : "Send reset code"}
        </Button>
      </form>

      <p className={styles.footerText}>
        Remember your password? <Link href="/login">Log in</Link>
      </p>
    </>
  );
}

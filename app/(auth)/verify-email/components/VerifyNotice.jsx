"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/shared/components/Button";
import { verifyEmailCode, resendVerificationCode } from "../services/verifyService";
import styles from "./VerifyNotice.module.css";

const RESEND_COOLDOWN_SECONDS = 5 * 60;

export default function VerifyNotice({ email, initialEmailFailed = false }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [resendState, setResendState] = useState("idle"); // idle | sending | sent
  const [cooldown, setCooldown] = useState(0);
  const [sendFailedNotice, setSendFailedNotice] = useState(initialEmailFailed);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError("Enter the 6-digit code from your email.");
      return;
    }
    setError(null);
    setVerifying(true);
    const result = await verifyEmailCode({ email, token: code });
    setVerifying(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    setVerified(true);
  };

  const handleResend = async () => {
    setResendState("sending");
    setError(null);
    const result = await resendVerificationCode({ email });
    if (result.error) {
      setError(result.error);
      setResendState("idle");
      return;
    }
    setSendFailedNotice(false);
    setResendState("sent");
    setCooldown(RESEND_COOLDOWN_SECONDS);
  };

  if (!email) {
    return (
      <div className={styles.wrap}>
        <h1 className={styles.heading}>Missing email</h1>
        <p className={styles.subtext}>
          We couldn&apos;t tell which account to verify. Please register again.
        </p>
        <Button href="/register" variant="outline" fullWidth>
          Back to Register
        </Button>
      </div>
    );
  }

  if (verified) {
    return (
      <div className={styles.wrap}>
        <div className={styles.iconSuccess} aria-hidden="true">
          ✓
        </div>
        <h1 className={styles.heading}>Email verified</h1>
        <p className={styles.subtext}>
          Your account is active. You can now log in to start your application.
        </p>
        <Button
          variant="primary"
          fullWidth
          onClick={() => router.push("/login")}
        >
          Continue to Login
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.icon} aria-hidden="true">
        ✉
      </div>
      <h1 className={styles.heading}>Enter your code</h1>
      {sendFailedNotice ? (
        <p className={styles.subtext}>
          Your account for <strong>{email}</strong> was created, but we couldn&apos;t send the
          verification code automatically. Click <strong>Resend code</strong> below to get one.
        </p>
      ) : (
        <p className={styles.subtext}>
          We sent a 6-digit code to <strong>{email}</strong>. Enter it below to verify your
          account.
        </p>
      )}

      <form className={styles.form} onSubmit={handleSubmit}>
        {error ? (
          <p className={styles.error} role="alert">
            {error}
          </p>
        ) : (
          sendFailedNotice && (
            <p className={styles.warning} role="alert">
              No code has been sent yet — use Resend below.
            </p>
          )
        )}

        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          autoFocus
          className={styles.codeInput}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        />

        <Button type="submit" variant="primary" fullWidth disabled={verifying}>
          {verifying ? "Verifying…" : "Verify"}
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
    </div>
  );
}

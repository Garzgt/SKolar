"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/shared/components/Button";
import { MailIcon } from "@/shared/components/Icons";
import { inviteKagawad } from "@/shared/services/kagawadAccountService";
import styles from "./InviteKagawadForm.module.css";

export default function InviteKagawadForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSaving(true);
    const result = await inviteKagawad(email);
    setIsSaving(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setSuccess(`An account was created for ${email}. They'll receive their temporary password by email.`);
    setEmail("");
    router.refresh();
  };

  return (
    <form className={styles.card} onSubmit={handleSubmit}>
      <h2 className={styles.cardHeading}>Add an SK Kagawad</h2>
      <p className={styles.hint}>
        Enter their Gmail address. We&apos;ll create their account and email them a temporary password.
      </p>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="kagawad-email">
          Email address
        </label>
        <div className={styles.inputIconWrap}>
          <MailIcon className={styles.inputIcon} />
          <input
            id="kagawad-email"
            type="email"
            placeholder="kagawad@gmail.com"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className={styles.success} role="status">
          {success}
        </p>
      )}

      <div className={styles.actions}>
        <Button type="submit" disabled={isSaving || !email}>
          {isSaving ? "Creating…" : "Add Kagawad"}
        </Button>
      </div>
    </form>
  );
}

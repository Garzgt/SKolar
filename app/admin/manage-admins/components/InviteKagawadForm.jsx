"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/shared/components/Button";
import { MailIcon } from "@/shared/components/Icons";
import { inviteKagawad } from "@/shared/services/kagawadAccountService";
import styles from "./InviteKagawadForm.module.css";

const EMPTY_FORM = { firstName: "", middleName: "", lastName: "", email: "" };

export default function InviteKagawadForm() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSaving(true);
    const result = await inviteKagawad(form);
    setIsSaving(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setSuccess(
      `An account was created for ${form.firstName} ${form.lastName} (${form.email}). They'll receive their temporary password by email.`
    );
    setForm(EMPTY_FORM);
    router.refresh();
  };

  const canSubmit = form.firstName && form.lastName && form.email;

  return (
    <form className={styles.card} onSubmit={handleSubmit}>
      <h2 className={styles.cardHeading}>Add an SK Kagawad</h2>
      <p className={styles.hint}>
        Enter their name and Gmail address so you know whose account is whose. We&apos;ll create their
        account and email them a temporary password.
      </p>

      <div className={styles.fieldsGrid}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="kagawad-first-name">
            First name
          </label>
          <input
            id="kagawad-first-name"
            type="text"
            className={styles.input}
            value={form.firstName}
            onChange={(e) => setField("firstName", e.target.value)}
            required
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="kagawad-last-name">
            Last name
          </label>
          <input
            id="kagawad-last-name"
            type="text"
            className={styles.input}
            value={form.lastName}
            onChange={(e) => setField("lastName", e.target.value)}
            required
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="kagawad-middle-name">
            Middle name <span className={styles.optional}>(optional)</span>
          </label>
          <input
            id="kagawad-middle-name"
            type="text"
            className={styles.input}
            value={form.middleName}
            onChange={(e) => setField("middleName", e.target.value)}
          />
        </div>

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
              className={`${styles.input} ${styles.inputWithIcon}`}
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
              required
            />
          </div>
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
        <Button type="submit" disabled={isSaving || !canSubmit}>
          {isSaving ? "Creating…" : "Add Kagawad"}
        </Button>
      </div>
    </form>
  );
}

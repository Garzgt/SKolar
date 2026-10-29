"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/shared/components/Button";
import { announcementSchema } from "../services/announcementSchema";
import { createAnnouncement, updateAnnouncement } from "../services/announcementService";
import styles from "./AnnouncementForm.module.css";

const BODY_MAX = 2000;

function toFormState(announcement) {
  return {
    title: announcement?.title ?? "",
    body: announcement?.body ?? "",
    published: announcement?.published ?? true,
  };
}

export default function AnnouncementForm({ announcement }) {
  const router = useRouter();
  const isEdit = Boolean(announcement);
  const formRef = useRef(null);
  const [form, setForm] = useState(() => toFormState(announcement));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Clicking Edit on a row far down a long list loaded this form above the
  // fold with no scroll, so an admin editing an older announcement could
  // easily miss that the form had changed at all.
  useEffect(() => {
    if (!isEdit) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    formRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, [isEdit]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    const parsed = announcementSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (!(key in fieldErrors)) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setIsSaving(true);
    const result = isEdit ? await updateAnnouncement(announcement.id, form) : await createAnnouncement(form);
    setIsSaving(false);

    if (result?.error) {
      setFormError(result.error);
      return;
    }

    router.refresh();
    if (isEdit) {
      router.push("/admin/announcements");
    } else {
      setForm(toFormState(null));
    }
  };

  return (
    <form ref={formRef} className={styles.card} onSubmit={handleSubmit}>
      <h2 className={styles.cardHeading}>{isEdit ? "Edit Announcement" : "Post a New Announcement"}</h2>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="announcement-title">
          Title
        </label>
        <input
          id="announcement-title"
          className={styles.input}
          placeholder="SK Scholarship applications are now OPEN!"
          value={form.title}
          maxLength={150}
          onChange={(e) => setField("title", e.target.value)}
        />
        {errors.title && <p className={styles.fieldError}>{errors.title}</p>}
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor="announcement-body">
            Message
          </label>
          <span className={styles.charCount}>
            {form.body.length}/{BODY_MAX}
          </span>
        </div>
        <textarea
          id="announcement-body"
          className={styles.textarea}
          rows={5}
          placeholder="Share the details students need to know..."
          value={form.body}
          maxLength={BODY_MAX}
          onChange={(e) => setField("body", e.target.value)}
        />
        {errors.body && <p className={styles.fieldError}>{errors.body}</p>}
      </div>

      <label className={styles.checkboxRow} htmlFor="announcement-published">
        <input
          id="announcement-published"
          type="checkbox"
          checked={form.published}
          onChange={(e) => setField("published", e.target.checked)}
        />
        Publish immediately (visible on the landing page and scholar dashboard)
      </label>

      {formError && (
        <p className={styles.error} role="alert">
          {formError}
        </p>
      )}

      <div className={styles.actions}>
        {isEdit && (
          <Button variant="outline" href="/admin/announcements">
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : isEdit ? "Save Changes" : form.published ? "Post Announcement" : "Save as Draft"}
        </Button>
      </div>
    </form>
  );
}

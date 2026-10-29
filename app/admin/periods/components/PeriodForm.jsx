"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/shared/components/Button";
import { periodSchema } from "../services/periodSchema";
import { createPeriod, updatePeriod } from "../services/adminPeriodsService";
import PeriodFormSidebar from "./PeriodFormSidebar";
import styles from "./PeriodForm.module.css";

const SEMESTER_OPTIONS = ["1st Semester", "2nd Semester", "Summer"];

function toFormState(period) {
  return {
    schoolYear: period?.school_year ?? "",
    semester: period?.semester ?? SEMESTER_OPTIONS[0],
    type: period?.type ?? "new",
    openDate: period?.open_date ?? "",
    closeDate: period?.close_date ?? "",
    slots: period?.slots != null ? String(period.slots) : "",
    stipendAmount: period?.stipend_amount != null ? String(period.stipend_amount) : "",
    budget: period?.budget != null ? String(period.budget) : "",
    requireGwa: period?.require_gwa ?? false,
    minGwa: period?.min_gwa != null ? String(period.min_gwa) : "",
  };
}

export default function PeriodForm({ period }) {
  const router = useRouter();
  const isEdit = Boolean(period);
  // "New" and "Edit" render at the same time in the client-side route tree
  // during navigation between them (they're sibling routes under the same
  // layout). Giving their fields the same literal DOM ids made Next's router
  // mis-attach a duplicate, zero-size ghost copy of this form on whichever
  // page was entered second — scoping ids per mode keeps the two renders
  // unambiguous.
  const idPrefix = isEdit ? "edit-period-" : "period-";
  const [form, setForm] = useState(() => toFormState(period));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    const parsed = periodSchema.safeParse(form);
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
    const result = isEdit ? await updatePeriod(period.id, form) : await createPeriod(form);
    setIsSaving(false);

    if (result?.error) {
      setFormError(result.error);
      return;
    }

    router.refresh();
    router.push("/admin/periods");
  };

  return (
    <div className={styles.layout}>
      <form className={styles.card} onSubmit={handleSubmit}>
      <div className={styles.grid}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${idPrefix}school-year`}>
            School Year
          </label>
          <input
            id={`${idPrefix}school-year`}
            className={styles.input}
            placeholder="2025-2026"
            value={form.schoolYear}
            onChange={(e) => setField("schoolYear", e.target.value)}
          />
          {errors.schoolYear && <p className={styles.fieldError}>{errors.schoolYear}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${idPrefix}semester`}>
            Semester
          </label>
          <select
            id={`${idPrefix}semester`}
            className={styles.select}
            value={form.semester}
            onChange={(e) => setField("semester", e.target.value)}
          >
            {SEMESTER_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {errors.semester && <p className={styles.fieldError}>{errors.semester}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${idPrefix}type`}>
            Type
          </label>
          <select
            id={`${idPrefix}type`}
            className={styles.select}
            value={form.type}
            onChange={(e) => setField("type", e.target.value)}
          >
            <option value="new">New Applicants</option>
            <option value="renewal">Renewal</option>
          </select>
          {errors.type && <p className={styles.fieldError}>{errors.type}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${idPrefix}slots`}>
            Slots
          </label>
          <input
            id={`${idPrefix}slots`}
            type="number"
            min="1"
            className={styles.input}
            value={form.slots}
            onChange={(e) => setField("slots", e.target.value)}
          />
          {errors.slots && <p className={styles.fieldError}>{errors.slots}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${idPrefix}open-date`}>
            Open Date
          </label>
          <input
            id={`${idPrefix}open-date`}
            type="date"
            className={styles.input}
            value={form.openDate}
            onChange={(e) => setField("openDate", e.target.value)}
          />
          {errors.openDate && <p className={styles.fieldError}>{errors.openDate}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${idPrefix}close-date`}>
            Close Date
          </label>
          <input
            id={`${idPrefix}close-date`}
            type="date"
            className={styles.input}
            value={form.closeDate}
            onChange={(e) => setField("closeDate", e.target.value)}
          />
          {errors.closeDate && <p className={styles.fieldError}>{errors.closeDate}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${idPrefix}stipend`}>
            Stipend Amount (₱)
          </label>
          <input
            id={`${idPrefix}stipend`}
            type="number"
            min="0"
            className={styles.input}
            value={form.stipendAmount}
            onChange={(e) => setField("stipendAmount", e.target.value)}
          />
          {errors.stipendAmount && <p className={styles.fieldError}>{errors.stipendAmount}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${idPrefix}budget`}>
            Total Budget (₱)
          </label>
          <input
            id={`${idPrefix}budget`}
            type="number"
            min="0"
            className={styles.input}
            value={form.budget}
            onChange={(e) => setField("budget", e.target.value)}
          />
          {errors.budget && <p className={styles.fieldError}>{errors.budget}</p>}
        </div>
      </div>

      <label className={styles.checkboxRow} htmlFor={`${idPrefix}require-gwa`}>
        <input
          id={`${idPrefix}require-gwa`}
          type="checkbox"
          checked={form.requireGwa}
          onChange={(e) => setField("requireGwa", e.target.checked)}
        />
        Require a minimum GWA to apply
      </label>

      {form.requireGwa && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${idPrefix}min-gwa`}>
            Minimum GWA
          </label>
          <input
            id={`${idPrefix}min-gwa`}
            type="number"
            min="60"
            max="100"
            step="0.01"
            className={styles.minGwaInput}
            value={form.minGwa}
            onChange={(e) => setField("minGwa", e.target.value)}
          />
          {errors.minGwa && <p className={styles.fieldError}>{errors.minGwa}</p>}
        </div>
      )}

      {formError && (
        <p className={styles.error} role="alert">
          {formError}
        </p>
      )}

      <div className={styles.actions}>
        <Button variant="outline" href="/admin/periods">
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : isEdit ? "Save Changes" : "Create Period"}
        </Button>
      </div>
      </form>

      <PeriodFormSidebar period={period} />
    </div>
  );
}

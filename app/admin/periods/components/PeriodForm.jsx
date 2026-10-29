"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/shared/components/Button";
import { periodSchema } from "../services/periodSchema";
import { createPeriod, updatePeriod } from "../services/adminPeriodsService";
import PeriodFormSidebar from "./PeriodFormSidebar";
import styles from "./PeriodForm.module.css";

const SEMESTER_OPTIONS = ["1st Semester", "2nd Semester", "Summer"];

// 2 years back (still editable) through 4 ahead (plannable in advance).
function buildSchoolYearOptions(currentValue) {
  const currentYear = new Date().getFullYear();
  const options = [];
  for (let offset = -2; offset <= 4; offset += 1) {
    const start = currentYear + offset;
    options.push(`${start}-${start + 1}`);
  }
  // An older/unusual value already on the record (e.g. legacy data) should
  // never silently disappear from the dropdown just because it falls
  // outside the normal generated window.
  if (currentValue && !options.includes(currentValue)) {
    options.unshift(currentValue);
  }
  return options;
}

function computeBudget(slots, stipendAmount) {
  if (slots === "" || stipendAmount === "") return null;
  const s = Number(slots);
  const p = Number(stipendAmount);
  if (!Number.isFinite(s) || !Number.isFinite(p)) return null;
  return String(s * p);
}

// PH school years run roughly August-May, so before August we're still in
// the school year that started the previous calendar year.
function currentSchoolYearDefault() {
  const now = new Date();
  const startYear = now.getMonth() < 7 ? now.getFullYear() - 1 : now.getFullYear();
  return `${startYear}-${startYear + 1}`;
}

function toFormState(period) {
  return {
    schoolYear: period?.school_year ?? currentSchoolYearDefault(),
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
  // An existing period already has a real saved budget that may deliberately
  // differ from slots x stipend (e.g. a buffer) - only auto-sync it for a
  // brand new period, or once the admin hasn't yet typed into Budget by hand.
  const [budgetTouched, setBudgetTouched] = useState(isEdit);

  const schoolYearOptions = buildSchoolYearOptions(form.schoolYear);

  // Live feedback the moment both dates are picked, rather than only after
  // a submit attempt fails periodSchema's closeDate >= openDate check.
  const hasInvalidDateRange = Boolean(
    form.openDate && form.closeDate && form.closeDate < form.openDate
  );

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  // Slots/stipend changes keep Budget in sync until the admin edits it
  // directly - setField alone can't do this since it only knows about one
  // field at a time, and the computed value needs both.
  const setFieldAndSyncBudget = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (!budgetTouched) {
        const computed = computeBudget(next.slots, next.stipendAmount);
        if (computed != null) next.budget = computed;
      }
      return next;
    });
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleBudgetChange = (value) => {
    setBudgetTouched(true);
    setField("budget", value);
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
          <select
            id={`${idPrefix}school-year`}
            className={styles.select}
            value={form.schoolYear}
            onChange={(e) => setField("schoolYear", e.target.value)}
          >
            {schoolYearOptions.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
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
            onChange={(e) => setFieldAndSyncBudget("slots", e.target.value)}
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
          {hasInvalidDateRange ? (
            <p className={styles.fieldError}>Close date can't be before the open date.</p>
          ) : (
            errors.closeDate && <p className={styles.fieldError}>{errors.closeDate}</p>
          )}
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
            onChange={(e) => setFieldAndSyncBudget("stipendAmount", e.target.value)}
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
            onChange={(e) => handleBudgetChange(e.target.value)}
          />
          <p className={styles.fieldHint}>Defaults to slots × stipend — edit to set a different amount.</p>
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

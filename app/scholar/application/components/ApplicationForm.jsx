"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Button from "@/shared/components/Button";
import { CalendarIcon, AlertCircleIcon } from "@/shared/components/Icons";
import ApplicationStepper from "./ApplicationStepper";
import ApplicationSidebar from "./ApplicationSidebar";
import PersonalInfoStep from "./PersonalInfoStep";
import SchoolInfoStep from "./SchoolInfoStep";
import GuardianInfoStep from "./GuardianInfoStep";
import EwalletStep from "./EwalletStep";
import { buildApplicationSchema, STEPS } from "../services/applicationSchema";
import { submitApplication } from "../services/applicationService";
import styles from "./ApplicationForm.module.css";

export default function ApplicationForm({ period, profile, slotsLeft, eligible = true }) {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [serverError, setServerError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const requireGwa = period?.require_gwa ?? false;

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(buildApplicationSchema(requireGwa)),
    mode: "onBlur",
    defaultValues: {
      firstName: profile?.first_name ?? "",
      middleName: profile?.middle_name ?? "",
      lastName: profile?.last_name ?? "",
      birthdate: profile?.birthdate ?? "",
      sex: profile?.sex ?? "",
      address: profile?.address ?? "",
      contactNo: profile?.contact_no ?? "",
      guardianName: profile?.guardian_name ?? "",
      guardianContact: profile?.guardian_contact ?? "",
    },
  });

  const currentStep = STEPS[stepIndex];
  const isLastStep = stepIndex === STEPS.length - 1;

  const handleNext = async () => {
    const valid = await trigger(currentStep.fields);
    if (valid) setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
  };

  const handleBack = () => setStepIndex((i) => Math.max(i - 1, 0));

  const onSubmit = async (values) => {
    setServerError(null);
    const result = await submitApplication(values);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    setSubmitted(true);
  };

  if (!period) {
    return (
      <div className={styles.closedWrap}>
        <h1 className={styles.heading}>My Application</h1>
        <div className={styles.closedCard}>
          <div className={styles.closedIcon} aria-hidden="true">
            <CalendarIcon />
          </div>
          <div>
            <h2 className={styles.closedHeading}>No Open Scholarship Period</h2>
            <p className={styles.closedText}>
              There&apos;s no application window open right now. We&apos;ll let you know the
              moment a new one starts.
            </p>
            <p className={styles.closedHint}>
              Check the <Link href="/">landing page</Link> or your Notifications for the next
              announcement.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!eligible) {
    const isNewOnlyPeriod = period.type === "new";
    return (
      <div className={styles.layout}>
        <div className={styles.formColumn}>
          <h1 className={styles.heading}>My Application</h1>
          <p className={styles.subtext}>
            {period.semester} {period.school_year}
          </p>

          <div className={styles.closedCard}>
            <div className={styles.closedIcon} aria-hidden="true">
              <AlertCircleIcon />
            </div>
            <div>
              <h2 className={styles.closedHeading}>
                {isNewOnlyPeriod ? "New Applicants Only" : "Renewal Scholars Only"}
              </h2>
              <p className={styles.closedText}>
                {isNewOnlyPeriod
                  ? "This application round is open only to students who haven't been approved as a scholar before."
                  : "This application round is open only to students who were already approved as a scholar in an earlier period."}
              </p>
              <p className={styles.closedHint}>
                {isNewOnlyPeriod
                  ? "You're already an approved scholar - watch your Notifications for the next Renewal round."
                  : "If you're applying for the first time, watch your Notifications for the next New Applicants round."}
              </p>
              <Button
                variant="primary"
                href={isNewOnlyPeriod ? "/scholar/payments" : "/scholar/dashboard"}
                className={styles.closedAction}
              >
                {isNewOnlyPeriod ? "View My Payments" : "Back to Dashboard"}
              </Button>
            </div>
          </div>
        </div>

        <ApplicationSidebar period={period} slotsLeft={slotsLeft} />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className={styles.layout}>
        <div className={styles.success}>
          <div className={styles.successIcon} aria-hidden="true">
            ✓
          </div>
          <h1 className={styles.heading}>Application submitted</h1>
          <p className={styles.subtext}>
            Your application is now pending review. Next, upload your required documents so it can
            move forward.
          </p>
          <div className={styles.successActions}>
            <Button variant="primary" onClick={() => router.push("/scholar/documents")}>
              Continue to Documents
            </Button>
            <Button variant="outline" onClick={() => router.push("/scholar/dashboard")}>
              Back to Dashboard
            </Button>
          </div>
        </div>

        <ApplicationSidebar period={period} slotsLeft={slotsLeft} />
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      <div className={styles.formColumn}>
        <h1 className={styles.heading}>My Application</h1>
        <p className={styles.subtext}>
          Applying for {period.semester} {period.school_year}
        </p>

        <ApplicationStepper steps={STEPS} currentIndex={stepIndex} />

        {serverError && (
          <p className={styles.serverError} role="alert">
            {serverError}
          </p>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {currentStep.key === "personal" && (
            <PersonalInfoStep register={register} errors={errors} />
          )}
          {currentStep.key === "school" && (
            <SchoolInfoStep
              register={register}
              errors={errors}
              requireGwa={requireGwa}
              minGwa={period.min_gwa}
            />
          )}
          {currentStep.key === "guardian" && (
            <GuardianInfoStep register={register} errors={errors} />
          )}
          {currentStep.key === "ewallet" && <EwalletStep register={register} errors={errors} />}

          <div className={styles.actions}>
            {stepIndex > 0 && (
              <Button type="button" variant="outline" onClick={handleBack}>
                Back
              </Button>
            )}
            <span className={styles.spacer} />
            {!isLastStep && (
              <Button type="button" variant="primary" onClick={handleNext}>
                Next
              </Button>
            )}
            {isLastStep && (
              <Button type="submit" variant="primary" disabled={isSubmitting}>
                {isSubmitting ? "Submitting…" : "Submit Application"}
              </Button>
            )}
          </div>
        </form>
      </div>

      <ApplicationSidebar period={period} slotsLeft={slotsLeft} />
    </div>
  );
}

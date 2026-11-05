"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Button from "@/shared/components/Button";
import PersonalInfoStep from "@/app/scholar/application/components/PersonalInfoStep";
import { kagawadProfileInfoSchema } from "../services/kagawadProfileSchema";
import { updateKagawadProfileInfo } from "../services/kagawadProfileService";
import styles from "./KagawadProfileInfoForm.module.css";

export default function KagawadProfileInfoForm({ profile, email }) {
  const router = useRouter();
  const [serverError, setServerError] = useState(null);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(kagawadProfileInfoSchema),
    mode: "onBlur",
    defaultValues: {
      firstName: profile?.first_name ?? "",
      middleName: profile?.middle_name ?? "",
      lastName: profile?.last_name ?? "",
      birthdate: profile?.birthdate ?? "",
      sex: profile?.sex ?? "",
      address: profile?.address ?? "",
      contactNo: profile?.contact_no ?? "",
    },
  });

  const onSubmit = async (values) => {
    setServerError(null);
    setSaved(false);
    const result = await updateKagawadProfileInfo(values);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    setSaved(true);
    // The sidebar greeting reads first_name from the layout's own server
    // fetch, which only re-runs on a refresh.
    router.refresh();
  };

  return (
    <form className={styles.card} onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2 className={styles.cardHeading}>Personal Information</h2>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="profile-email">
          Email address
        </label>
        <input id="profile-email" className={styles.input} value={email ?? ""} disabled readOnly />
        <p className={styles.hint}>Contact the SK Chairman if you need to change your email.</p>
      </div>

      <PersonalInfoStep register={register} errors={errors} />

      {serverError && (
        <p className={styles.serverError} role="alert">
          {serverError}
        </p>
      )}
      {saved && !serverError && (
        <p className={styles.successMessage} role="status">
          Your information has been updated.
        </p>
      )}

      <div className={styles.actions}>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

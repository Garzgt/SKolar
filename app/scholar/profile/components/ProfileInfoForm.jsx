"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Button from "@/shared/components/Button";
import PersonalInfoStep from "../../application/components/PersonalInfoStep";
import GuardianInfoStep from "../../application/components/GuardianInfoStep";
import { profileInfoSchema } from "../services/profileSchema";
import { updateProfileInfo } from "../services/profileService";
import styles from "./ProfileInfoForm.module.css";

export default function ProfileInfoForm({ profile, email }) {
  const router = useRouter();
  const [serverError, setServerError] = useState(null);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileInfoSchema),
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

  const onSubmit = async (values) => {
    setServerError(null);
    setSaved(false);
    const result = await updateProfileInfo(values);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    setSaved(true);
    // The sidebar greeting reads first_name from the layout's own server
    // fetch, which only re-runs on a refresh - without this a changed name
    // would look like it silently failed to save until the next hard nav.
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
        <p className={styles.hint}>Contact the SK office if you need to change your email.</p>
      </div>

      <PersonalInfoStep register={register} errors={errors} />

      <p className={styles.sectionLabel}>Parent / Guardian</p>
      <GuardianInfoStep register={register} errors={errors} />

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

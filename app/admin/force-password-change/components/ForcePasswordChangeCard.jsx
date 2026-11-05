"use client";

import { useRouter } from "next/navigation";
import ChangePasswordForm from "@/shared/components/ChangePasswordForm";
import { completeForcedPasswordChange } from "../services/forcePasswordChangeService";

export default function ForcePasswordChangeCard() {
  const router = useRouter();

  return (
    <ChangePasswordForm
      action={completeForcedPasswordChange}
      heading="Set Your Password"
      submitLabel="Set Password & Continue"
      submittingLabel="Setting password…"
      successMessage="Password set. Taking you to your dashboard…"
      onSuccess={() => {
        setTimeout(() => router.push("/admin/dashboard"), 900);
      }}
    />
  );
}

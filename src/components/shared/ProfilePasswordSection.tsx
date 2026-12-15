// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { useForm } from "react-hook-form";

import FormInputField from "@/components/common/FormInputField";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { PROFILE_PASSWORD_SCHEMA } from "@/constants/profile";
import type { ProfilePasswordValues } from "@/types/shared";

// Change the password of the signed-in user
// CMP CMP CMP
const ProfilePasswordSection = () => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfilePasswordValues>({
    resolver: zodResolver(PROFILE_PASSWORD_SCHEMA),
    defaultValues: { currentPassword: "", newPassword: "" },
  });

  // FUNCTIONS
  // TODO: update the password through the API once the backend is available
  const onSubmit = async () => {
    toast.add({ type: "success", title: "Password updated" });
    reset();
  };

  // JSX JSX JSX
  return (
    <SectionCard title="Password" icon={Lock}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-4"
      >
        <FormInputField
          control={control}
          name="currentPassword"
          label="Current password"
          type="password"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
        />

        <FormInputField
          control={control}
          name="newPassword"
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.newPassword?.message}
        />

        <Button type="submit" loading={isSubmitting} className="w-fit">
          Update password
        </Button>
      </form>
    </SectionCard>
  );
};

export default ProfilePasswordSection;

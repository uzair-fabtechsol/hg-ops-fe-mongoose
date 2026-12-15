// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { User } from "lucide-react";
import { useForm } from "react-hook-form";

import FormInputField from "@/components/common/FormInputField";
import SectionCard from "@/components/common/SectionCard";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  PROFILE_DETAILS_SCHEMA,
  PROFILE_DETAILS_WITH_MOBILE_SCHEMA,
} from "@/constants/profile";
import type { ProfileData, ProfileDetailsValues } from "@/types/shared";
import { getInitials } from "@/utils/format";

// TYPES
type ProfileDetailsSectionProps = {
  profile: ProfileData;
};

// Name and email, plus the mobile number that receives sign-in codes when the role has one
// CMP CMP CMP
const ProfileDetailsSection = ({ profile }: ProfileDetailsSectionProps) => {
  // VARS
  const { fullName, email, mobile, subtitle } = profile;
  const hasMobile = mobile !== undefined;
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileDetailsValues>({
    resolver: zodResolver(
      hasMobile ? PROFILE_DETAILS_WITH_MOBILE_SCHEMA : PROFILE_DETAILS_SCHEMA,
    ),
    defaultValues: { fullName, email, mobile },
  });

  // FUNCTIONS
  // TODO: save the details through the API once the backend is available
  const onSubmit = async () => {
    toast.add({ type: "success", title: "Details saved" });
  };

  // JSX JSX JSX
  return (
    <SectionCard title="My details" icon={User}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-4"
      >
        <div className="flex items-center gap-3">
          <Avatar className="size-12">
            <AvatarFallback className="bg-primary text-primary-foreground">
              {getInitials(fullName)}
            </AvatarFallback>
          </Avatar>
          <div>
            <b className="block">{fullName}</b>
            <span className="text-sm text-muted-foreground">{subtitle}</span>
          </div>
        </div>

        <FormInputField
          control={control}
          name="fullName"
          label="Full name"
          error={errors.fullName?.message}
        />

        <FormInputField
          control={control}
          name="email"
          label="Email"
          type="email"
          error={errors.email?.message}
        />

        {hasMobile && (
          <FormInputField
            control={control}
            name="mobile"
            label="Mobile for sign-in codes"
            type="tel"
            error={errors.mobile?.message}
          />
        )}

        <Button type="submit" loading={isSubmitting} className="w-fit">
          Save changes
        </Button>
      </form>
    </SectionCard>
  );
};

export default ProfileDetailsSection;

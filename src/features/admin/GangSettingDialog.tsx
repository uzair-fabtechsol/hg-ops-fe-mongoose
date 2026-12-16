// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Users } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import {
  GANG_SETTING_SCHEMA,
  GANG_SETTING_DEFAULT_VALUES,
} from "@/constants/gangSetting";
import type { GangSettingDialogProps, GangSettingValues } from "@/types/admin";
import type { SaveGangSettingBody } from "@/types/gang";

// Form to set the most members one gang can have and the number below which it is understaffed
// CMP
const GangSettingDialog = ({
  open,
  title,
  setting,
  isSaving,
  onSave,
  onClose,
}: GangSettingDialogProps) => {
  // VARS
  // The form starts with the saved values, so one value can change without typing the other again
  const startValues: GangSettingValues = setting
    ? {
        maxMembersPerGang: String(setting.maxMembersPerGang),
        understaffedThreshold: String(setting.understaffedThreshold),
      }
    : GANG_SETTING_DEFAULT_VALUES;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GangSettingValues, unknown, SaveGangSettingBody>({
    resolver: zodResolver(GANG_SETTING_SCHEMA),
    defaultValues: startValues,
    // NOTE: follows the saved setting, so the form shows the new values after a save
    values: startValues,
  });

  // FUNCTIONS
  const handleClose = () => {
    reset(startValues);
    onClose();
  };

  // After a failure the dialog stays open, so the user can try again
  const handleValidSubmit = (body: SaveGangSettingBody) => onSave(body);

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={Users}
      title={title}
      description="Set the most members and the understaffed threshold."
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          Save
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="understaffedThreshold"
        label="Understaffed threshold"
        hint="A gang with fewer members than this is understaffed."
        inputMode="numeric"
        placeholder="e.g. 2"
        error={errors.understaffedThreshold?.message}
      />

      <FormInputField
        control={control}
        name="maxMembersPerGang"
        label="Most members"
        hint="The leader counts as a member."
        inputMode="numeric"
        placeholder="e.g. 5"
        error={errors.maxMembersPerGang?.message}
      />
    </AppDialog>
  );
};

export default GangSettingDialog;

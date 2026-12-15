// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { PoundSterling } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormTextareaField from "@/components/common/FormTextareaField";
import ReadOnlyField from "@/components/common/ReadOnlyField";
import {
  HOURLY_RATE_SCHEMA,
  HOURLY_RATE_DEFAULT_VALUES,
} from "@/constants/user";
import { useUpdateUserHourlyRate } from "@/hooks/useUserHook";
import type { UpdateUserHourlyRateRequestBody } from "@/response-types/userResponseType";
import type {
  UpdateHourlyRateDialogProps,
  HourlyRateValues,
} from "@/types/admin";
import { getUtcToday } from "@/utils/date";
import { formatExactMoney, penceToPounds } from "@/utils/format";

// Form to set one user's hourly rate
// CMP
const UpdateHourlyRateDialog = ({
  user,
  open,
  onClose,
}: UpdateHourlyRateDialogProps) => {
  // VARS
  const { _id: id, fullName, hourlyRateInPence } = user;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<HourlyRateValues, unknown, UpdateUserHourlyRateRequestBody>({
    resolver: zodResolver(HOURLY_RATE_SCHEMA),
    defaultValues: HOURLY_RATE_DEFAULT_VALUES,
  });

  const { mutate: updateHourlyRate, isPending } = useUpdateUserHourlyRate();

  const currentRate =
    hourlyRateInPence === null
      ? ""
      : formatExactMoney(penceToPounds(hourlyRateInPence));

  // FUNCTIONS
  const handleClose = () => {
    reset(HOURLY_RATE_DEFAULT_VALUES);
    onClose();
  };

  const handleValidSubmit = (body: UpdateUserHourlyRateRequestBody) => {
    updateHourlyRate(
      { userId: id, body },
      // After a failure the dialog stays open, so the user can try again
      { onSuccess: handleClose },
    );
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={PoundSterling}
      title="Update hourly rate"
      description={fullName}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isPending}>
          Update rate
        </AppButton>
      }
    >
      {/* NOTE: disabled, so the first focus goes to the new rate */}
      <ReadOnlyField
        label="Current rate (£ per hour)"
        value={currentRate}
        placeholder="No rate set"
        disabled
      />

      <FormInputField
        control={control}
        name="hourlyRate"
        label="New rate (£ per hour)"
        inputMode="decimal"
        placeholder="e.g. 19.99"
        error={errors.hourlyRate?.message}
      />

      <FormInputField
        control={control}
        name="effectiveDate"
        label="Effective date (optional)"
        type="date"
        min={getUtcToday()}
        hint="Leave empty for today. The table shows the new rate as soon as it is saved."
        error={errors.effectiveDate?.message}
      />

      <FormTextareaField
        control={control}
        name="reason"
        label="Reason (optional)"
        placeholder="e.g. Annual review"
        error={errors.reason?.message}
      />
    </AppDialog>
  );
};

export default UpdateHourlyRateDialog;

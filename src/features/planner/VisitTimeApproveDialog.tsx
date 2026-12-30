// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormTextareaField from "@/components/common/FormTextareaField";
import { getTimeApprovalSchema } from "@/constants/jobVisit";
import { useApproveJobVisitTimeSheet } from "@/hooks/useJobVisitHook";
import type {
  VisitTimeApprovalValues,
  VisitTimeApproveDialogProps,
} from "@/types/planner";
import { formatDuration } from "@/utils/date";
import { toApprovedMinutes } from "@/utils/visitTimer";

// Approves one person's time on a visit, all of it or less with the reason
// NOTE: mount it only while it is open, so it always starts from the time worked
// CMP
const VisitTimeApproveDialog = ({
  visitId,
  userId,
  userName,
  workedMinutes,
  onClose,
}: VisitTimeApproveDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VisitTimeApprovalValues>({
    resolver: zodResolver(getTimeApprovalSchema(workedMinutes)),
    defaultValues: {
      hours: String(Math.floor(workedMinutes / 60)),
      minutes: String(workedMinutes % 60),
      reason: "",
    },
  });
  const [hours, minutes] = useWatch({ control, name: ["hours", "minutes"] });
  const isLess = toApprovedMinutes({ hours, minutes }) < workedMinutes;
  const { mutate: approveTimeSheet, isPending } = useApproveJobVisitTimeSheet();

  // FUNCTIONS
  // After a failure the dialog stays open, with the reason shown in a toast
  const handleValidSubmit = (values: VisitTimeApprovalValues) => {
    const approvedMinutes = toApprovedMinutes(values);

    approveTimeSheet(
      {
        jobVisitId: visitId,
        userId,
        // NOTE: an empty body approves all the time worked
        ...(approvedMinutes < workedMinutes && {
          totalMinutesApproved: approvedMinutes,
          reason: values.reason,
        }),
      },
      { onSuccess: onClose },
    );
  };

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      variant="warning"
      icon={CircleCheck}
      title={`Approve time of ${userName}`}
      description="An approval cannot be changed or withdrawn."
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isPending}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isPending}>
          Approve time
        </AppButton>
      }
    >
      <p className="text-muted-foreground">
        Time worked: {formatDuration(workedMinutes * 60_000)}. After the first
        approval, no time of this visit can be corrected.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <FormInputField
          control={control}
          name="hours"
          label="Approved hours"
          type="number"
          min={0}
          error={errors.hours?.message}
        />
        <FormInputField
          control={control}
          name="minutes"
          label="Approved minutes"
          type="number"
          min={0}
          max={59}
          error={errors.minutes?.message}
        />
      </div>
      {isLess && (
        <FormTextareaField
          control={control}
          name="reason"
          label="Reason"
          placeholder="e.g. A break was not paused"
          error={errors.reason?.message}
        />
      )}
    </AppDialog>
  );
};

export default VisitTimeApproveDialog;

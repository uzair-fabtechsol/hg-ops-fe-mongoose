// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Clock } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormTextareaField from "@/components/common/FormTextareaField";
import { getTimeCorrectionSchema } from "@/constants/jobVisit";
import { useChangeJobVisitTimes } from "@/hooks/useJobVisitHook";
import type {
  VisitTimeEditDialogProps,
  VisitTimeEditValues,
} from "@/types/planner";
import { toInputTime, withInputTime } from "@/utils/date";
import { formatDate } from "@/utils/format";

// Corrects one person's start or end time on a visit, with the reason
// NOTE: mount it only while it is open, so it always starts from the saved times
// CMP
const VisitTimeEditDialog = ({
  visitId,
  userId,
  timeSheet,
  onClose,
}: VisitTimeEditDialogProps) => {
  // VARS
  // NOTE: kept from when the dialog opened, so a refetch does not change what counts as edited
  const [saved] = useState(() => ({
    startTime: timeSheet.startedAt
      ? toInputTime(new Date(timeSheet.startedAt))
      : "",
    endTime: timeSheet.endedAt ? toInputTime(new Date(timeSheet.endedAt)) : "",
  }));
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VisitTimeEditValues>({
    resolver: zodResolver(getTimeCorrectionSchema(saved)),
    defaultValues: { ...saved, reason: "" },
  });
  const { mutate: changeTimes, isPending } = useChangeJobVisitTimes();

  // FUNCTIONS
  // After a failure the dialog stays open, with the reason shown in a toast
  const handleValidSubmit = ({
    startTime,
    endTime,
    reason,
  }: VisitTimeEditValues) => {
    const { startedAt, endedAt } = timeSheet;

    changeTimes(
      {
        jobVisitId: visitId,
        userId,
        reason,
        ...(startedAt &&
          startTime !== saved.startTime && {
            startedAt: withInputTime(startedAt, startTime),
          }),
        ...(endedAt &&
          endTime !== saved.endTime && {
            endedAt: withInputTime(endedAt, endTime),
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
      icon={Clock}
      title={`Edit time of ${timeSheet.userDetails?.fullName ?? "Unknown user"}`}
      description={
        timeSheet.startedAt ? formatDate(timeSheet.startedAt) : undefined
      }
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isPending}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isPending}>
          Save time
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="startTime"
        label="Start time"
        type="time"
        error={errors.startTime?.message}
      />
      {saved.endTime ? (
        <FormInputField
          control={control}
          name="endTime"
          label="End time"
          type="time"
          error={errors.endTime?.message}
        />
      ) : (
        <p className="text-muted-foreground">
          The end time can be changed after the timer is stopped.
        </p>
      )}
      <FormTextareaField
        control={control}
        name="reason"
        label="Reason"
        placeholder="e.g. The leader started the timers late"
        error={errors.reason?.message}
      />
    </AppDialog>
  );
};

export default VisitTimeEditDialog;

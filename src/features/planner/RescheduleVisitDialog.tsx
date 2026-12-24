// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarPlus } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import {
  getRescheduleMinDate,
  getRescheduleSchema,
  getVisitDateWarning,
} from "@/constants/jobVisit";
import { useRescheduleJobVisit } from "@/hooks/useJobVisitHook";
import type {
  RescheduleVisitDialogProps,
  RescheduleVisitValues,
} from "@/types/planner";

// Plans a postponed visit again on a new date.
// NOTE: mount it only while it is open, so it always starts empty
// CMP
const RescheduleVisitDialog = ({
  job,
  visit,
  onClose,
}: RescheduleVisitDialogProps) => {
  // VARS
  const minDate = getRescheduleMinDate(visit.visitDate);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RescheduleVisitValues>({
    resolver: zodResolver(getRescheduleSchema(minDate)),
    defaultValues: { visitDate: "" },
  });
  const visitDate = useWatch({ control, name: "visitDate" });
  const dateWarning = getVisitDateWarning(job, visitDate);
  const { mutate: rescheduleVisit, isPending } = useRescheduleJobVisit();

  // FUNCTIONS
  // After a failure the dialog stays open, with the reason shown in a toast
  const handleValidSubmit = (values: RescheduleVisitValues) =>
    rescheduleVisit(
      { jobVisitId: visit._id, ...values },
      { onSuccess: onClose },
    );

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      icon={CalendarPlus}
      title="Plan the visit again"
      description="Choose the new visit date."
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isPending}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isPending}>
          Plan visit
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="visitDate"
        label="Visit date"
        type="date"
        min={minDate}
        error={errors.visitDate?.message}
      />

      {/* NOTE: a warning only, the visit can still be saved */}
      {dateWarning && (
        <AppAlert
          variant="danger"
          title={dateWarning}
          description="You can still save the visit, but it will be marked as out of range."
        />
      )}
    </AppDialog>
  );
};

export default RescheduleVisitDialog;

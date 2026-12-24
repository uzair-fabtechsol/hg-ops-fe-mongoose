// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  JOB_VISIT_STATUS_ACTIONS,
  JOB_VISIT_STATUS_REASON_SCHEMA,
} from "@/constants/jobVisit";
import { useChangeJobVisitStatus } from "@/hooks/useJobVisitHook";
import type {
  VisitStatusDialogProps,
  VisitStatusValues,
} from "@/types/planner";

// Cancels or postpones a visit, with the reason.
// NOTE: mount it only while it is open, so it always starts empty
// CMP
const VisitStatusDialog = ({
  visitId,
  status,
  onClose,
}: VisitStatusDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VisitStatusValues>({
    resolver: zodResolver(JOB_VISIT_STATUS_REASON_SCHEMA),
    defaultValues: { description: "" },
  });
  const { mutate: changeStatus, isPending } = useChangeJobVisitStatus();
  const { title, description, confirmLabel } = JOB_VISIT_STATUS_ACTIONS[status];
  const isCancel = status === "cancelled";

  // FUNCTIONS
  // After a failure the dialog stays open, with the reason shown in a toast
  const handleValidSubmit = (values: VisitStatusValues) =>
    changeStatus(
      { jobVisitId: visitId, status, ...values },
      { onSuccess: onClose },
    );

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      variant={isCancel ? "danger" : "warning"}
      title={title}
      description={description}
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isPending}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton
          type="submit"
          variant={isCancel ? "destructive" : "default"}
          loading={isPending}
        >
          {confirmLabel}
        </AppButton>
      }
    >
      <FormTextareaField
        control={control}
        name="description"
        label="Reason"
        placeholder="e.g. Client asked to move it to next week"
        error={errors.description?.message}
      />
    </AppDialog>
  );
};

export default VisitStatusDialog;

// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormTextareaField from "@/components/common/FormTextareaField";
import { VARIATION_REJECT_SCHEMA } from "@/constants/jobVisit";
import { useRejectJobVisitVariation } from "@/hooks/useJobVisitHook";
import type {
  RejectVariationDialogProps,
  VariationRejectValues,
} from "@/types/planner";

// Records that the client rejected a variation, with the reason.
// NOTE: mount it only while it is open, so it always starts empty
// CMP
const RejectVariationDialog = ({
  visitId,
  variation,
  onClose,
}: RejectVariationDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VariationRejectValues>({
    resolver: zodResolver(VARIATION_REJECT_SCHEMA),
    defaultValues: { reason: "" },
  });
  const { mutate: rejectVariation, isPending } = useRejectJobVisitVariation();

  // FUNCTIONS
  // After a failure the dialog stays open, with the reason shown in a toast
  const handleValidSubmit = ({ reason }: VariationRejectValues) =>
    rejectVariation(
      { jobVisitId: visitId, variationId: variation._id, reason },
      { onSuccess: onClose },
    );

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      variant="danger"
      title="Reject variation"
      description="A rejection is final."
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isPending}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" variant="destructive" loading={isPending}>
          Reject variation
        </AppButton>
      }
    >
      <p className="text-muted-foreground wrap-anywhere">
        Record that the client rejected “{variation.title}”.
      </p>
      <FormTextareaField
        control={control}
        name="reason"
        label="Reason *"
        placeholder="e.g. The battens are part of the original work"
        error={errors.reason?.message}
      />
    </AppDialog>
  );
};

export default RejectVariationDialog;

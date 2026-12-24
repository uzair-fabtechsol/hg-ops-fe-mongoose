// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  COMPLETE_VISIT_SCHEMA,
  VISIT_OUTCOME_OPTIONS,
} from "@/constants/operativeJob";
import { useCompleteJobVisit } from "@/hooks/useJobVisitHook";
import type {
  CompleteVisitDialogProps,
  CompleteVisitValues,
} from "@/types/operative";

// The gang leader ends the visit with its outcome.
// NOTE: mount it only while it is open, so it always starts empty
// CMP
const CompleteVisitDialog = ({
  visitId,
  onClose,
}: CompleteVisitDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CompleteVisitValues>({
    resolver: zodResolver(COMPLETE_VISIT_SCHEMA),
    defaultValues: { type: "completed", description: "" },
  });
  const { mutate: completeVisit, isPending } = useCompleteJobVisit();

  // FUNCTIONS
  // After a failure the dialog stays open, with the reason shown in a toast
  const handleValidSubmit = (values: CompleteVisitValues) =>
    completeVisit({ jobVisitId: visitId, ...values }, { onSuccess: onClose });

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      icon={CircleCheck}
      title="Complete the visit"
      description="This cannot be undone."
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isPending}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isPending}>
          Complete visit
        </AppButton>
      }
    >
      <p className="text-muted-foreground">
        Every timer still running or paused is stopped. The risk assessment,
        before and after photos and the summary must be done first.
      </p>

      <FormSelectField
        control={control}
        name="type"
        label="Outcome"
        options={VISIT_OUTCOME_OPTIONS}
        error={errors.type?.message}
      />

      <FormTextareaField
        control={control}
        name="description"
        label="Description"
        placeholder="e.g. Tiles replaced and site cleared"
        error={errors.description?.message}
      />
    </AppDialog>
  );
};

export default CompleteVisitDialog;

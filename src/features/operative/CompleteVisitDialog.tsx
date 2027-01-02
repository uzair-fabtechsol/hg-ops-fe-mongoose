// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import AppLoader from "@/components/common/AppLoader";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  COMPLETE_VISIT_SCHEMA,
  REPORT_FAILED_CLOSE_MS,
  VISIT_OUTCOME_OPTIONS,
} from "@/constants/operativeJob";
import {
  useCompleteJobVisit,
  useCreateJobVisitReport,
} from "@/hooks/useJobVisitHook";
import type {
  CompleteVisitDialogProps,
  CompleteVisitValues,
} from "@/types/operative";

// The gang leader ends the visit with its outcome. The branded PDF of the visit is then made, uploaded, saved and opened.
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
  const { mutateAsync: completeVisit, isPending } = useCompleteJobVisit();
  const {
    createReport,
    isPending: isReporting,
    hasFailed: hasReportFailed,
  } = useCreateJobVisitReport();
  const [isCompleted, setIsCompleted] = useState(false);

  // FUNCTIONS
  const handleValidSubmit = async (values: CompleteVisitValues) => {
    try {
      await completeVisit({ jobVisitId: visitId, ...values });
    } catch {
      // The hook shows why the visit was not completed, and the form stays open
      return;
    }

    setIsCompleted(true);

    if (await createReport(visitId)) onClose();
    // NOTE: the report is then created from the visit page
    else setTimeout(onClose, REPORT_FAILED_CLOSE_MS);
  };

  // JSX
  if (isCompleted) {
    return (
      <AppDialog
        open
        onClose={onClose}
        icon={CircleCheck}
        title="Visit report"
        description="The visit is completed."
        // NOTE: Escape or a click outside must not hide a request in progress
        isLocked={isReporting}
      >
        {hasReportFailed ? (
          <AppAlert
            variant="danger"
            title="The PDF failed"
            description="Try again later with the Create report button on the visit."
          />
        ) : (
          <>
            <AppLoader />
            <p className="text-center text-muted-foreground">
              We are working on the visit report. Keep this page open.
            </p>
          </>
        )}
      </AppDialog>
    );
  }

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
      <fieldset disabled={isPending} className="flex flex-col gap-4">
        <p className="text-muted-foreground">
          Every timer still running or paused is stopped. The risk assessment,
          before and after photos and the summary must be done first. For the
          Completed outcome, also record the material used and, on a contract
          job, a quantity on at least one SOR line.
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
      </fieldset>
    </AppDialog>
  );
};

export default CompleteVisitDialog;

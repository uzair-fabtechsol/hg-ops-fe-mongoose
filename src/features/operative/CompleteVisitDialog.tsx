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
  VISIT_OUTCOME_OPTIONS,
} from "@/constants/operativeJob";
import {
  useCompleteJobVisit,
  useSubmitJobVisitBrandedPdf,
  useUploadJobVisitBrandedPdf,
} from "@/hooks/useJobVisitHook";
import type { JobVisitBrandedPdfUploadUrl } from "@/response-types/jobVisitResponseType";
import type {
  CompleteVisitDialogProps,
  CompleteVisitValues,
} from "@/types/operative";

import SaveVisitReportButton from "./SaveVisitReportButton";

// The gang leader ends the visit with its outcome. The branded PDF of the visit is then made, uploaded and saved.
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
  const uploadReport = useUploadJobVisitBrandedPdf();
  const saveReport = useSubmitJobVisitBrandedPdf();
  // Set once the visit is completed. The server gives the upload link only then
  const [upload, setUpload] = useState<JobVisitBrandedPdfUploadUrl | null>(
    null,
  );
  const isReporting = uploadReport.isPending || saveReport.isPending;
  const hasReportFailed = uploadReport.isError || saveReport.isError;

  // FUNCTIONS
  // NOTE: awaited calls, not mutate callbacks, so the report is still saved if the leader goes to another page
  const handleReport = async ({
    key,
    uploadUrl,
  }: JobVisitBrandedPdfUploadUrl) => {
    try {
      await uploadReport.mutateAsync({ jobVisitId: visitId, uploadUrl });
      await saveReport.mutateAsync({ jobVisitId: visitId, key });
      onClose();
    } catch {
      // The hooks show the error, and the dialog offers to try again
    }
  };

  const handleValidSubmit = async (values: CompleteVisitValues) => {
    try {
      const { data } = await completeVisit({ jobVisitId: visitId, ...values });

      setUpload(data.pdfUploadUrl);
      await handleReport(data.pdfUploadUrl);
    } catch {
      // The hook shows why the visit was not completed, and the form stays open
    }
  };

  // JSX
  if (upload) {
    return (
      <AppDialog
        open
        onClose={onClose}
        icon={CircleCheck}
        title="Visit report"
        description="The visit is completed."
        // NOTE: Escape or a click outside must not hide a request in progress
        isLocked={isReporting}
        footer={
          hasReportFailed && (
            <SaveVisitReportButton
              visitId={visitId}
              label="Try again"
              onSaved={onClose}
            />
          )
        }
      >
        {hasReportFailed && !isReporting ? (
          <AppAlert
            variant="danger"
            title="The visit report was not saved"
            description="Check your connection and try again. You can also save the report later from the visit page."
          />
        ) : (
          <>
            <AppLoader />
            <p className="text-center text-muted-foreground">
              Creating and saving the visit report. Keep this page open.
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

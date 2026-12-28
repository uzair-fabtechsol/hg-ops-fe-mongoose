// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";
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
  // Once S3 has the file, another try only saves its key
  const [isUploaded, setIsUploaded] = useState(false);
  const isReporting = uploadReport.isPending || saveReport.isPending;
  const hasReportFailed = uploadReport.isError || saveReport.isError;

  // NOTE: closing or reloading the tab now would lose the report for good, so the browser asks first
  useEffect(() => {
    if (!upload) return;

    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);

    return () => window.removeEventListener("beforeunload", warn);
  }, [upload]);

  // FUNCTIONS
  // NOTE: awaited calls, not mutate callbacks, so the report is still saved if the leader goes to another page
  const handleReport = async (
    { key, uploadUrl }: JobVisitBrandedPdfUploadUrl,
    hasFile: boolean,
  ) => {
    try {
      if (!hasFile) {
        await uploadReport.mutateAsync({ jobVisitId: visitId, uploadUrl });
        setIsUploaded(true);
      }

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
      await handleReport(data.pdfUploadUrl, false);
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
        // NOTE: the report can be made only now, so a stray click must not close it
        isLocked
        footer={
          hasReportFailed &&
          !isReporting && (
            <>
              <AppButton variant="outline" onClick={onClose}>
                Leave without report
              </AppButton>
              <AppButton onClick={() => handleReport(upload, isUploaded)}>
                Try again
              </AppButton>
            </>
          )
        }
      >
        {hasReportFailed && !isReporting ? (
          <AppAlert
            variant="danger"
            title="The visit report was not saved"
            description="Check your connection and try again. The upload link works for 5 minutes, and the report cannot be made later."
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

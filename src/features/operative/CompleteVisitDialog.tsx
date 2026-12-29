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
  REPORT_TAB_MESSAGE,
  VISIT_OUTCOME_OPTIONS,
} from "@/constants/operativeJob";
import {
  useCompleteJobVisit,
  useCreateJobVisitBrandedPdfUploadUrl,
  useSubmitJobVisitBrandedPdf,
  useUploadJobVisitBrandedPdf,
  useViewJobVisitBrandedPdf,
} from "@/hooks/useJobVisitHook";
import type {
  CompleteVisitDialogProps,
  CompleteVisitValues,
} from "@/types/operative";
import { openBlankTab } from "@/utils/tab";

// The gang leader ends the visit with its outcome. The branded PDF of the visit is then made, uploaded, saved and opened in a new tab.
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
  const createUploadUrl = useCreateJobVisitBrandedPdfUploadUrl();
  const uploadReport = useUploadJobVisitBrandedPdf();
  const saveReport = useSubmitJobVisitBrandedPdf();
  const viewReport = useViewJobVisitBrandedPdf();
  const [isCompleted, setIsCompleted] = useState(false);
  const isReporting =
    createUploadUrl.isPending ||
    uploadReport.isPending ||
    saveReport.isPending ||
    viewReport.isPending;
  const hasReportFailed =
    createUploadUrl.isError || uploadReport.isError || saveReport.isError;

  // FUNCTIONS
  // NOTE: awaited calls, not mutate callbacks, so the report is still saved if the leader goes to another page
  const handleReport = async (tab: Window | null) => {
    try {
      const { data } = await createUploadUrl.mutateAsync(visitId);
      const { key, uploadUrl } = data.pdfUploadUrl;

      await uploadReport.mutateAsync({ jobVisitId: visitId, uploadUrl });
      await saveReport.mutateAsync({ jobVisitId: visitId, key });
    } catch {
      // NOTE: the hooks show the error. The dialog then closes, and the report is saved from the visit page
      tab?.close();
      setTimeout(onClose, REPORT_FAILED_CLOSE_MS);
      return;
    }

    if (tab) {
      try {
        const { data } = await viewReport.mutateAsync(visitId);
        tab.location.replace(data.pdfUrl);
      } catch {
        // The report is saved, and the visit page can open it
        tab.close();
      }
    }

    onClose();
  };

  const handleValidSubmit = async (values: CompleteVisitValues) => {
    const tab = openBlankTab();

    if (tab) tab.document.body.textContent = REPORT_TAB_MESSAGE;

    try {
      await completeVisit({ jobVisitId: visitId, ...values });
    } catch {
      // The hook shows why the visit was not completed, and the form stays open
      tab?.close();
      return;
    }

    setIsCompleted(true);
    await handleReport(tab);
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
            title="The PDF part failed"
            description="Save it with the Save report button on the visit."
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

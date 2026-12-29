// IMPORTS
import { FileUp } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import {
  useCreateJobVisitBrandedPdfUploadUrl,
  useSubmitJobVisitBrandedPdf,
  useUploadJobVisitBrandedPdf,
} from "@/hooks/useJobVisitHook";
import type { SaveVisitReportButtonProps } from "@/types/operative";

// Saves the branded PDF of a completed visit that has none: a new upload link, then the upload, then the key
// CMP
const SaveVisitReportButton = ({
  visitId,
  label,
  onSaved,
}: SaveVisitReportButtonProps) => {
  // VARS
  const createUploadUrl = useCreateJobVisitBrandedPdfUploadUrl();
  const uploadReport = useUploadJobVisitBrandedPdf();
  const saveReport = useSubmitJobVisitBrandedPdf();
  const isSaving =
    createUploadUrl.isPending || uploadReport.isPending || saveReport.isPending;

  // FUNCTIONS
  // NOTE: awaited calls, not mutate callbacks, so the report is still saved if the leader goes to another page
  const handleSave = async () => {
    try {
      const { data } = await createUploadUrl.mutateAsync(visitId);
      const { key, uploadUrl } = data.pdfUploadUrl;

      await uploadReport.mutateAsync({ jobVisitId: visitId, uploadUrl });
      await saveReport.mutateAsync({ jobVisitId: visitId, key });
      onSaved?.();
    } catch {
      // The hooks show the error, and the button can be pressed again
    }
  };

  // JSX
  return (
    <AppButton
      loading={isSaving}
      leftIcon={<AppIcon icon={FileUp} inheritColor />}
      onClick={handleSave}
    >
      {label}
    </AppButton>
  );
};

export default SaveVisitReportButton;

// IMPORTS
import { FileText, RefreshCw } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useCreateJobVisitVariationReport } from "@/hooks/useJobVisitHook";
import type { VariationPdfActionsProps } from "@/types/planner";
import { openBlankTab } from "@/utils/tab";

// The PDF of one variation: open the saved one, or generate it, after a confirmation
// CMP
const VariationPdfActions = ({
  visitId,
  variation,
  canGenerate,
  getPdfUrl,
}: VariationPdfActionsProps) => {
  // VARS
  const [isConfirming, setIsConfirming] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const { createReport, isPending } = useCreateJobVisitVariationReport();
  const hasPdf = Boolean(variation.pdf);
  const generateLabel = hasPdf ? "Regenerate PDF" : "Generate PDF";

  // FUNCTIONS
  const handleView = async () => {
    const tab = openBlankTab();

    if (!tab) return;

    setIsOpening(true);
    const url = await getPdfUrl(variation._id);
    setIsOpening(false);

    // Without a link, only the empty tab is left to close
    if (url) tab.location.replace(url);
    else tab.close();
  };

  // After a failure the dialog stays open, with the reason shown in a toast
  const handleGenerate = async () => {
    const isSaved = await createReport({
      jobVisitId: visitId,
      variationId: variation._id,
    });

    if (isSaved) setIsConfirming(false);
  };

  // JSX
  return (
    <>
      {hasPdf && (
        <AppButton
          variant="outline"
          leftIcon={<AppIcon icon={FileText} inheritColor />}
          loading={isOpening}
          onClick={handleView}
        >
          View PDF
        </AppButton>
      )}
      {canGenerate && (
        <AppButton
          variant={hasPdf ? "outline" : "default"}
          leftIcon={
            <AppIcon icon={hasPdf ? RefreshCw : FileText} inheritColor />
          }
          loading={isPending}
          onClick={() => setIsConfirming(true)}
        >
          {generateLabel}
        </AppButton>
      )}

      <ConfirmDialog
        open={isConfirming}
        title={generateLabel}
        description={
          hasPdf
            ? "A new PDF replaces the saved one."
            : "A PDF of this variation is created and saved."
        }
        message={
          hasPdf
            ? "The earlier file stays in the visit history."
            : "The gang leader cannot edit this variation once it has a PDF."
        }
        confirmLabel={generateLabel}
        variant="warning"
        onConfirm={handleGenerate}
        onClose={() => setIsConfirming(false)}
        isPending={isPending}
      />
    </>
  );
};

export default VariationPdfActions;

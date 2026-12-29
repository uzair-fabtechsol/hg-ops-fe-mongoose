// IMPORTS
import { FileText } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import { useViewJobVisitBrandedPdf } from "@/hooks/useJobVisitHook";
import type { VisitReportButtonProps } from "@/types/shared";
import { openBlankTab } from "@/utils/tab";

// Opens the saved branded PDF of a visit in a new tab
// CMP
const VisitReportButton = ({ visitId }: VisitReportButtonProps) => {
  // VARS
  const { mutateAsync: getReportUrl, isPending } = useViewJobVisitBrandedPdf();

  // FUNCTIONS
  const handleView = async () => {
    const tab = openBlankTab();

    if (!tab) return;

    try {
      const { data } = await getReportUrl(visitId);
      tab.location.replace(data.pdfUrl);
    } catch {
      // The hook shows the error, so only the empty tab is left to close
      tab.close();
    }
  };

  // JSX
  return (
    <AppButton
      variant="outline"
      leftIcon={<AppIcon icon={FileText} inheritColor />}
      loading={isPending}
      onClick={handleView}
    >
      View report
    </AppButton>
  );
};

export default VisitReportButton;

// IMPORTS
import { FileText } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import { toast } from "@/components/ui/toast";
import { useViewJobVisitBrandedPdf } from "@/hooks/useJobVisitHook";
import type { VisitReportButtonProps } from "@/types/shared";

// Opens the saved branded PDF of a visit in a new tab
// CMP
const VisitReportButton = ({ visitId }: VisitReportButtonProps) => {
  // VARS
  const { mutateAsync: getReportUrl, isPending } = useViewJobVisitBrandedPdf();

  // FUNCTIONS
  const handleView = async () => {
    // NOTE: the tab is opened during the click, because browsers block one opened after a request
    const tab = window.open("", "_blank");

    if (!tab) {
      toast.add({ type: "error", title: "Allow pop-ups to view the report" });
      return;
    }

    tab.opener = null;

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

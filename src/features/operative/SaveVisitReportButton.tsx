// IMPORTS
import { FileUp } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import { useCreateJobVisitReport } from "@/hooks/useJobVisitHook";
import type { SaveVisitReportButtonProps } from "@/types/operative";

// Creates the report of a completed visit that has none, then opens it
// CMP
const SaveVisitReportButton = ({ visitId }: SaveVisitReportButtonProps) => {
  // VARS
  const { createReport, isPending } = useCreateJobVisitReport();

  // FUNCTIONS

  // JSX
  return (
    <AppButton
      loading={isPending}
      leftIcon={<AppIcon icon={FileUp} inheritColor />}
      onClick={() => createReport(visitId)}
    >
      Create report
    </AppButton>
  );
};

export default SaveVisitReportButton;

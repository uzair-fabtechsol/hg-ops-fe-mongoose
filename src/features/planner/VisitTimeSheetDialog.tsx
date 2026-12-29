// IMPORTS
import { Clock } from "lucide-react";

import AppDialog from "@/components/common/AppDialog";
import type { VisitTimeSheetDialogProps } from "@/types/planner";

import VisitTimeSheet from "./VisitTimeSheet";

// The time sheets of the gang on one visit
// CMP
const VisitTimeSheetDialog = ({
  timeSheets,
  onClose,
}: VisitTimeSheetDialogProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      icon={Clock}
      size="lg"
      title="Edit time"
      description="The time sheets of the gang on this visit."
    >
      <VisitTimeSheet timeSheets={timeSheets} />
    </AppDialog>
  );
};

export default VisitTimeSheetDialog;

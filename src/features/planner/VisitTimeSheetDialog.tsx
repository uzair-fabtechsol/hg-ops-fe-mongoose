// IMPORTS
import { Clock } from "lucide-react";
import { useState } from "react";

import AppDialog from "@/components/common/AppDialog";
import type { VisitTimeSheetDialogProps } from "@/types/planner";

import VisitTimeEditDialog from "./VisitTimeEditDialog";
import VisitTimeSheet from "./VisitTimeSheet";

// The time sheets of the gang on one visit, where each person's times can be corrected
// CMP
const VisitTimeSheetDialog = ({
  visitId,
  timeSheets,
  onClose,
}: VisitTimeSheetDialogProps) => {
  // VARS
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = timeSheets.find(
    ({ userDetails }) => userDetails?._id === editingId,
  );

  // FUNCTIONS

  // JSX
  // NOTE: one dialog at a time, so closing the edit form returns to the list
  if (editingId && editing) {
    return (
      <VisitTimeEditDialog
        visitId={visitId}
        userId={editingId}
        timeSheet={editing}
        onClose={() => setEditingId(null)}
      />
    );
  }

  return (
    <AppDialog
      open
      onClose={onClose}
      icon={Clock}
      size="lg"
      title="Edit time"
      description="The time sheets of the gang on this visit."
    >
      <VisitTimeSheet timeSheets={timeSheets} onEdit={setEditingId} />
    </AppDialog>
  );
};

export default VisitTimeSheetDialog;

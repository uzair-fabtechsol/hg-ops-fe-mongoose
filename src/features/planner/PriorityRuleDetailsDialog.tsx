// IMPORTS
import { useGetPriorityRuleDetails } from "@/hooks/usePriorityRuleHook";
import type { RecordDetailsDialogProps } from "@/types/planner";
import { getPriorityRuleRecord } from "@/utils/jobRecords";

import RecordDialog from "./RecordDialog";

// Fetches the chosen priority rule when it is opened
// CMP
const PriorityRuleDetailsDialog = ({
  recordId,
  onClose,
}: RecordDetailsDialogProps) => {
  // VARS
  const { data, isPending } = useGetPriorityRuleDetails(recordId);
  const record = data?.data.priorityRule;

  // FUNCTIONS

  // JSX
  return (
    <RecordDialog
      label="Priority rule"
      record={record && getPriorityRuleRecord(record)}
      isLoading={isPending}
      onClose={onClose}
    />
  );
};

export default PriorityRuleDetailsDialog;

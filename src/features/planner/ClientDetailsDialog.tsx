// IMPORTS
import { useGetClientDetails } from "@/hooks/clientHooks";
import type { RecordDetailsDialogProps } from "@/types/planner";
import { getClientRecord } from "@/utils/jobRecords";

import RecordDialog from "./RecordDialog";

// Fetches the chosen client when it is opened
// CMP
const ClientDetailsDialog = ({
  recordId,
  onClose,
}: RecordDetailsDialogProps) => {
  // VARS
  const { data, isPending } = useGetClientDetails(recordId);
  const record = data?.data.client;

  // FUNCTIONS

  // JSX
  return (
    <RecordDialog
      label="Client"
      record={record && getClientRecord(record)}
      isLoading={isPending}
      onClose={onClose}
    />
  );
};

export default ClientDetailsDialog;

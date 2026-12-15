// IMPORTS
import { useGetCompanyDetails } from "@/hooks/useCompanyHook";
import type { RecordDetailsDialogProps } from "@/types/planner";
import { getCompanyRecord } from "@/utils/jobRecords";

import RecordDialog from "./RecordDialog";

// Fetches the chosen company when it is opened
// CMP
const CompanyDetailsDialog = ({
  recordId,
  onClose,
}: RecordDetailsDialogProps) => {
  // VARS
  const { data, isPending } = useGetCompanyDetails(recordId);
  const record = data?.data.company;

  // FUNCTIONS

  // JSX
  return (
    <RecordDialog
      label="Company"
      record={record && getCompanyRecord(record)}
      isLoading={isPending}
      onClose={onClose}
    />
  );
};

export default CompanyDetailsDialog;

// IMPORTS
import { useGetContracts } from "@/hooks/useContractHook";
import type { ContractDetailsDialogProps } from "@/types/planner";
import { getContractRecord } from "@/utils/jobRecords";

import RecordDialog from "./RecordDialog";

// Fetches the chosen contract when it is opened
// NOTE: a roofing planner can only list contracts, so the list is narrowed to the chosen one
// CMP
const ContractDetailsDialog = ({
  contract: { _id: id, reference, companyId, clientId },
  onClose,
}: ContractDetailsDialogProps) => {
  // VARS
  const { data, isPending } = useGetContracts({
    search: reference,
    companyId,
    clientId,
    // The most the API allows, as the search also matches descriptions
    limit: 100,
  });
  const record = data?.data.contracts.find((item) => item._id === id);

  // FUNCTIONS

  // JSX
  return (
    <RecordDialog
      label="Contract"
      record={record && getContractRecord(record)}
      isLoading={isPending}
      onClose={onClose}
    />
  );
};

export default ContractDetailsDialog;

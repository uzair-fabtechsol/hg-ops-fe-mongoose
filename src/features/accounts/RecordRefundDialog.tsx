// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ReceiptText } from "lucide-react";
import { useForm } from "react-hook-form";

import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import { Button } from "@/components/ui/button";
import { REFUND_SCHEMA } from "@/constants/supplierRefund";
import type { RefundValues, SupplierCredit } from "@/types/accounts";
import { formatExactMoney } from "@/utils/format";

// TYPES
type RecordRefundDialogProps = {
  // The credit note to record the refund for, or undefined when the dialog is closed
  credit: SupplierCredit | undefined;
  onClose: () => void;
  onSubmit: (values: RefundValues) => void;
};

// CONSTANTS
const DEFAULT_VALUES: RefundValues = { reference: "Received" };

// CMP CMP CMP
const RecordRefundDialog = ({
  credit,
  onClose,
  onSubmit,
}: RecordRefundDialogProps) => {
  // VARS
  const { control, handleSubmit, reset } = useForm<RefundValues>({
    resolver: zodResolver(REFUND_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  const handleClose = () => {
    reset(DEFAULT_VALUES);
    onClose();
  };

  const handleValidSubmit = (values: RefundValues) => {
    onSubmit(values);
    handleClose();
  };

  if (!credit) return null;

  // JSX JSX JSX
  return (
    <AppDialog
      open
      onClose={handleClose}
      icon={ReceiptText}
      title="Record refund"
      description={
        <>
          {credit.id} · {credit.supplier} · {formatExactMoney(credit.amount)}
        </>
      }
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={<Button type="submit">Record refund</Button>}
    >
      <FormInputField
        control={control}
        name="reference"
        label="Refund reference"
        placeholder="e.g. BACS 21 Oct"
      />
    </AppDialog>
  );
};

export default RecordRefundDialog;

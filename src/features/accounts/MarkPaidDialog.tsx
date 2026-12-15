// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { PoundSterling } from "lucide-react";
import { useForm } from "react-hook-form";

import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import { Button } from "@/components/ui/button";
import { MARK_PAID_SCHEMA } from "@/constants/accounts";
import type { CompletedJob, PayValues } from "@/types/accounts";
import { formatExactMoney } from "@/utils/format";

// TYPES
type MarkPaidDialogProps = {
  // The invoiced job to mark paid, or undefined when the dialog is closed
  job: CompletedJob | undefined;
  onClose: () => void;
  onSubmit: (values: PayValues) => void;
};

// CONSTANTS
const DEFAULT_VALUES: PayValues = { reference: "" };

// CMP CMP CMP
const MarkPaidDialog = ({ job, onClose, onSubmit }: MarkPaidDialogProps) => {
  // VARS
  const { control, handleSubmit, reset } = useForm<PayValues>({
    resolver: zodResolver(MARK_PAID_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  const handleClose = () => {
    reset(DEFAULT_VALUES);
    onClose();
  };

  const handleValidSubmit = (values: PayValues) => {
    onSubmit(values);
    handleClose();
  };

  if (!job) return null;

  // JSX JSX JSX
  return (
    <AppDialog
      open
      onClose={handleClose}
      icon={PoundSterling}
      title="Mark as paid"
      description={
        <>
          {job.id} · invoice {job.invoice?.number} · total{" "}
          {formatExactMoney(job.invoice?.total ?? 0)}
        </>
      }
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={<Button type="submit">Mark paid and complete</Button>}
    >
      <FormInputField
        control={control}
        name="reference"
        label="Payment reference"
        placeholder="e.g. BACS 21 Oct"
      />
    </AppDialog>
  );
};

export default MarkPaidDialog;

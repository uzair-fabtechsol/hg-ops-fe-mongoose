// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Undo2 } from "lucide-react";
import { useForm } from "react-hook-form";

import AppDialog from "@/components/common/AppDialog";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import { Button } from "@/components/ui/button";
import { RETURN_REASONS, RETURN_SCHEMA } from "@/constants/accounts";
import type { CompletedJob, ReturnValues } from "@/types/accounts";

// TYPES
type ReturnToPlannerDialogProps = {
  // The job to return, or undefined when the dialog is closed
  job: CompletedJob | undefined;
  onClose: () => void;
  onSubmit: (values: ReturnValues) => void;
};

// CONSTANTS
const DEFAULT_VALUES: ReturnValues = {
  reason: RETURN_REASONS[0].value,
  note: "",
};

// CMP CMP CMP
const ReturnToPlannerDialog = ({
  job,
  onClose,
  onSubmit,
}: ReturnToPlannerDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReturnValues>({
    resolver: zodResolver(RETURN_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  const handleClose = () => {
    reset(DEFAULT_VALUES);
    onClose();
  };

  const handleValidSubmit = (values: ReturnValues) => {
    onSubmit(values);
    handleClose();
  };

  if (!job) return null;

  // JSX JSX JSX
  return (
    <AppDialog
      open
      onClose={handleClose}
      icon={Undo2}
      title="Return to the planner"
      description={
        <>
          {job.id} · {job.address}
        </>
      }
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={<Button type="submit">Return to planner</Button>}
    >
      <FormSelectField
        control={control}
        name="reason"
        label="What needs clarifying? *"
        options={RETURN_REASONS}
        error={errors.reason?.message}
      />

      <FormTextareaField
        control={control}
        name="note"
        label="Note for the planner"
        placeholder="What should the planner check?"
      />
    </AppDialog>
  );
};

export default ReturnToPlannerDialog;

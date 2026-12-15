// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { PencilLine } from "lucide-react";

import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { VISIT_CORRECTION_SCHEMA } from "@/constants/planner";
import type { VisitCorrectionValues } from "@/types/planner";

// TYPES
type VisitCorrectionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Gets a short text that describes the saved correction
  onSave: (summary: string) => void;
};

// CONSTANTS
const FIELDS = ["SOR RF-151 quantity done", "Materials", "Time on site"].map(
  (value) => ({ value, label: value }),
);

const DEFAULT_VALUES: VisitCorrectionValues = {
  field: FIELDS[0].value,
  value: "",
  reason: "",
};

// CMP CMP CMP
const VisitCorrectionDialog = ({
  open,
  onOpenChange,
  onSave,
}: VisitCorrectionDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VisitCorrectionValues>({
    resolver: zodResolver(VISIT_CORRECTION_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  // The next time the dialog opens it starts empty
  const handleClose = () => {
    reset(DEFAULT_VALUES);
    onOpenChange(false);
  };

  // TODO: store the correction beside the original field entry through the API
  const handleSave = ({ field, value }: VisitCorrectionValues) => {
    onSave(`${field}: corrected to ${value || "the new value"}.`);
    handleClose();
    toast.add({ type: "success", title: "Audit entry created" });
  };

  // JSX JSX JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={PencilLine}
      size="lg"
      title="Audited correction"
      description="The original entry stays on record."
      onSubmit={handleSubmit(handleSave)}
      footer={<Button type="submit">Save correction</Button>}
    >
      <p className="text-muted-foreground">
        Your correction is added beside it with your name and reason.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormSelectField
          control={control}
          name="field"
          label="Field"
          options={FIELDS}
        />

        <FormInputField
          control={control}
          name="value"
          label="Corrected value"
          placeholder="e.g. 4"
        />

        <FormTextareaField
          control={control}
          name="reason"
          label="Reason (required)"
          placeholder="Why is the correction needed?"
          error={errors.reason?.message}
          fieldClassName="sm:col-span-2"
        />
      </div>
    </AppDialog>
  );
};

export default VisitCorrectionDialog;

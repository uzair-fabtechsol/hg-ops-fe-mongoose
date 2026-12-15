// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { BadgeCheck } from "lucide-react";

import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import { Button } from "@/components/ui/button";
import { SCAFFOLD_APPROVAL_SCHEMA } from "@/constants/planner";
import { SCAFFOLD_APPROVAL_SOURCES } from "@/constants/scaffoldRequest";
import type { ScaffoldApprovalValues } from "@/types/planner";

// TYPES
type ScaffoldApprovalDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Gets where the approval came from and who approved it
  onApprove: (source: string, approvedBy: string) => void;
};

// CONSTANTS
const SOURCE_OPTIONS = SCAFFOLD_APPROVAL_SOURCES.map((value) => ({
  value,
  label: value,
}));

const DEFAULT_VALUES: ScaffoldApprovalValues = {
  source: SCAFFOLD_APPROVAL_SOURCES[0],
  approvedBy: "",
};

// CMP CMP CMP
const ScaffoldApprovalDialog = ({
  open,
  onOpenChange,
  onApprove,
}: ScaffoldApprovalDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ScaffoldApprovalValues>({
    resolver: zodResolver(SCAFFOLD_APPROVAL_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  // The next time the dialog opens it starts empty
  const handleClose = () => {
    reset(DEFAULT_VALUES);
    onOpenChange(false);
  };

  const handleApprove = ({ source, approvedBy }: ScaffoldApprovalValues) => {
    onApprove(source, approvedBy);
    handleClose();
  };

  // JSX JSX JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={BadgeCheck}
      size="lg"
      title="Record client approval"
      description="Move the request on for allocation."
      onSubmit={handleSubmit(handleApprove)}
      footer={
        <Button type="submit">
          Approve and move to Unallocated Scaffolding
        </Button>
      }
    >
      <p className="text-muted-foreground">
        On approval the request moves straight into Unallocated Scaffolding.
      </p>

      <FormSelectField
        control={control}
        name="source"
        label="Where did the approval come from?"
        options={SOURCE_OPTIONS}
      />

      <FormInputField
        control={control}
        name="approvedBy"
        label="Approved by (client name) *"
        placeholder="e.g. Sam Hughes, Aire Housing"
        error={errors.approvedBy?.message}
      />
    </AppDialog>
  );
};

export default ScaffoldApprovalDialog;

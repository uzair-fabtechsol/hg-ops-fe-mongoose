// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CalendarPlus } from "lucide-react";

import AppDialog from "@/components/common/AppDialog";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { FOLLOW_UP_VISIT_SCHEMA } from "@/constants/planner";
import type { FollowUpVisitValues } from "@/types/planner";

// TYPES
type JobFollowUpDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// CONSTANTS
const REASONS = ["No access", "Unsafe"].map((value) => ({
  value,
  label: value,
}));

const GANGS = ["R1", "R2", "R3", "R4", "R5", "R6"].map((value) => ({
  value,
  label: value,
}));

const DEFAULT_VALUES: FollowUpVisitValues = {
  reason: "No access",
  gang: "R2",
  note: "",
};

// CMP CMP CMP
const JobFollowUpDialog = ({ open, onOpenChange }: JobFollowUpDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FollowUpVisitValues>({
    resolver: zodResolver(FOLLOW_UP_VISIT_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  // The next time the dialog opens it starts empty
  const handleClose = () => {
    reset(DEFAULT_VALUES);
    onOpenChange(false);
  };

  // TODO: create the follow-up visit through the API and re-allocate the job
  const handleCreate = () => {
    handleClose();
    toast.add({
      type: "success",
      title: "Follow-up visit created and job re-allocated",
    });
  };

  // JSX JSX JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={CalendarPlus}
      size="lg"
      title="Create follow-up visit"
      description="For No access or Unsafe outcomes."
      onSubmit={handleSubmit(handleCreate)}
      footer={<Button type="submit">Create follow-up</Button>}
    >
      <p className="text-muted-foreground">
        The job is re-allocated and keeps its reference.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormSelectField
          control={control}
          name="reason"
          label="Reason"
          options={REASONS}
        />

        <FormSelectField
          control={control}
          name="gang"
          label="Re-allocate to"
          options={GANGS}
        />

        <FormTextareaField
          control={control}
          name="note"
          label="Note (mandatory)"
          placeholder="What happened and what is needed next"
          error={errors.note?.message}
          fieldClassName="sm:col-span-2"
        />
      </div>
    </AppDialog>
  );
};

export default JobFollowUpDialog;

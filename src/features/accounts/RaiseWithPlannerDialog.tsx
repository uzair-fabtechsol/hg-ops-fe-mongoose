// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { MessageSquare } from "lucide-react";
import { useForm } from "react-hook-form";

import AppDialog from "@/components/common/AppDialog";
import FormTextareaField from "@/components/common/FormTextareaField";
import ReadOnlyField from "@/components/common/ReadOnlyField";
import { Button } from "@/components/ui/button";
import { RAISE_WITH_PLANNER_SCHEMA } from "@/constants/accounts";
import type { RaiseValues } from "@/types/accounts";

// TYPES
type RaiseWithPlannerDialogProps = {
  // The job to raise, or null when the dialog is closed
  jobId: string | null;
  onClose: () => void;
  onSubmit: (values: RaiseValues) => void;
};

// CONSTANTS
const DEFAULT_VALUES: RaiseValues = { problem: "" };

// CMP CMP CMP
const RaiseWithPlannerDialog = ({
  jobId,
  onClose,
  onSubmit,
}: RaiseWithPlannerDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RaiseValues>({
    resolver: zodResolver(RAISE_WITH_PLANNER_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  const handleClose = () => {
    reset(DEFAULT_VALUES);
    onClose();
  };

  const handleValidSubmit = (values: RaiseValues) => {
    onSubmit(values);
    handleClose();
  };

  if (!jobId) return null;

  // JSX JSX JSX
  return (
    <AppDialog
      open
      onClose={handleClose}
      icon={MessageSquare}
      title="Raise with a planner"
      description="Ask for job data to be checked."
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={<Button type="submit">Send to planner</Button>}
    >
      <p className="text-muted-foreground">
        Accounts cannot edit job data. The planner answers or makes an audited
        correction, then the job returns here.
      </p>

      <ReadOnlyField label="Job" value={jobId} />

      <FormTextareaField
        control={control}
        name="problem"
        label="What looks wrong?"
        placeholder="e.g. SOR line 2 quantity does not match the signed completion sheet"
        error={errors.problem?.message}
      />
    </AppDialog>
  );
};

export default RaiseWithPlannerDialog;

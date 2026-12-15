// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { MessageSquare } from "lucide-react";
import { useForm } from "react-hook-form";

import AppDialog from "@/components/common/AppDialog";
import FormTextareaField from "@/components/common/FormTextareaField";
import { Button } from "@/components/ui/button";
import { RAISE_WITH_CONTROLLER_SCHEMA } from "@/constants/accounts";
import type { RaiseValues } from "@/types/accounts";

// TYPES
type RaiseWithControllerDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: RaiseValues) => void;
};

// CONSTANTS
const DEFAULT_VALUES: RaiseValues = { problem: "" };

// CMP CMP CMP
const RaiseWithControllerDialog = ({
  isOpen,
  onClose,
  onSubmit,
}: RaiseWithControllerDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RaiseValues>({
    resolver: zodResolver(RAISE_WITH_CONTROLLER_SCHEMA),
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

  // JSX JSX JSX
  return (
    <AppDialog
      open={isOpen}
      onClose={handleClose}
      icon={MessageSquare}
      title="Raise with the Controller"
      description="Ask for a figure to be checked."
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={<Button type="submit">Send to Controller</Button>}
    >
      <p className="text-muted-foreground">
        Accounts cannot edit values. The Controller checks the figure and
        corrects the batch if needed.
      </p>

      <FormTextareaField
        control={control}
        name="problem"
        label="Which figure looks wrong?"
        error={errors.problem?.message}
      />
    </AppDialog>
  );
};

export default RaiseWithControllerDialog;

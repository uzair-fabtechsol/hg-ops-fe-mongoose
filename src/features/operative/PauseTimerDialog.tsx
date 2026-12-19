// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Pause } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import { PAUSE_TIMER_SCHEMA } from "@/constants/operativeJob";
import type {
  PauseTimerDialogProps,
  PauseTimerValues,
} from "@/types/operative";

// Asks why the timer is paused. The server needs a reason for every pause.
// CMP
const PauseTimerDialog = ({
  target,
  onClose,
  onSubmit,
  isPending,
}: PauseTimerDialogProps) => {
  // VARS
  const { control, handleSubmit, reset } = useForm<PauseTimerValues>({
    resolver: zodResolver(PAUSE_TIMER_SCHEMA),
    defaultValues: { reason: "" },
  });

  // FUNCTIONS
  const handleClose = () => {
    reset();
    onClose();
  };

  if (!target) return null;

  // JSX
  return (
    <AppDialog
      open
      onClose={handleClose}
      icon={Pause}
      title={target.userId ? "Pause timer" : "Pause everyone's timer"}
      description="Say why the work stops."
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <AppButton type="submit" disabled={isPending}>
          Pause
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="reason"
        label="Reason"
        placeholder="e.g. Lunch break, rain"
      />
    </AppDialog>
  );
};

export default PauseTimerDialog;

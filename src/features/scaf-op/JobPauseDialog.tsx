// IMPORTS
import AppDialog from "@/components/common/AppDialog";
import { Button } from "@/components/ui/button";
import { PAUSE_REASONS } from "@/constants/scafOpJob";

// TYPES
type JobPauseDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPause: (reason: string) => void;
};

// Asks why the job is paused. Picking a reason pauses it right away.
// CMP CMP CMP
const JobPauseDialog = ({
  open,
  onOpenChange,
  onPause,
}: JobPauseDialogProps) => {
  // VARS

  // FUNCTIONS
  const handlePick = (reason: string) => {
    onPause(reason);
    onOpenChange(false);
  };

  const handleClose = () => onOpenChange(false);

  // JSX JSX JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      variant="warning"
      title="Pause the job"
      description="The labour clock stops while paused."
    >
      <div className="flex flex-col gap-2">
        {PAUSE_REASONS.map((reason) => (
          <Button
            key={reason}
            variant="outline"
            className="justify-start"
            onClick={() => handlePick(reason)}
          >
            {reason}
          </Button>
        ))}
      </div>
    </AppDialog>
  );
};

export default JobPauseDialog;

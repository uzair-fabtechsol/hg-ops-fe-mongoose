// IMPORTS
import { Check, ShieldAlert } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

// TYPES
type JobSafetyBlockedProps = {
  question: string;
  // Called when the Controller has cleared the block, the safety check is then repeated
  onCleared: () => void;
};

// Shown when a critical safety question failed: work stops until the Controller clears it
// CMP CMP CMP
const JobSafetyBlocked = ({ question, onCleared }: JobSafetyBlockedProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <>
      <Alert variant="destructive">
        <ShieldAlert />
        <AlertDescription>
          <b>Work stopped: safety check failed.</b> {question} The Controller
          has been notified.
        </AlertDescription>
      </Alert>

      <SectionCard
        title="What happens next"
        icon={Check}
        action={<StatusBadge label="design review only" tone="neutral" />}
      >
        <div className="flex flex-col gap-3">
          <p className="text-muted-foreground">
            You cannot continue until the Controller clears the block.
          </p>
          <div className="flex flex-wrap gap-3">
            {/* NOTE: on the real system the Controller clears the block, this button stands in for it */}
            <Button leftIcon={<Check />} onClick={onCleared}>
              Controller clears the block
            </Button>
            <Button to="/scaf-op/jobs" variant="outline">
              My scaffolds
            </Button>
          </div>
        </div>
      </SectionCard>
    </>
  );
};

export default JobSafetyBlocked;

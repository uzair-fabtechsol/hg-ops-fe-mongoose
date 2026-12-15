// IMPORTS
import {
  Check,
  FileText,
  Flag,
  List,
  MapPin,
  Play,
  ShieldAlert,
} from "lucide-react";

import CardGrid from "@/components/common/CardGrid";
import ItemsList from "@/components/common/ItemsList";
import KeyValueList from "@/components/common/KeyValueList";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type {
  ScafOpJob,
  ScafOpJobDetail,
  ScafOpJobState,
  ScafOpSignOff,
} from "@/types/scafOp";

// TYPES
type JobDetailProps = {
  job: ScafOpJob;
  detail: ScafOpJobDetail;
  state: ScafOpJobState;
  // Why the job cannot be started yet, empty when it can
  startBlocker: string;
  // Whether the safety check is already passed
  hasPassedSafety: boolean;
  signOff: ScafOpSignOff | null;
  onStart: () => void;
  onBackToJob: () => void;
  onHandover: () => void;
  onOpenFile: () => void;
};

// CMP CMP CMP
const JobDetail = ({
  job,
  detail,
  state,
  startBlocker,
  hasPassedSafety,
  signOff,
  onStart,
  onBackToJob,
  onHandover,
  onOpenFile,
}: JobDetailProps) => {
  // VARS
  const isErect = job.kind === "erect";

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <>
      <PageHeader
        pageHeading={`${job.id} · ${job.address}`}
        pageDescription={`${job.client} · ${job.slot} · roofing job ${detail.roofingJob}`}
        pageHeaderRightSection={
          <StatusBadge
            label={isErect ? "Put up" : "Take down"}
            tone={isErect ? "success" : "warning"}
          />
        }
      />

      <CardGrid columns={2}>
        {/* DIVIDER The job ------------------------- */}
        <SectionCard title="The job" icon={MapPin}>
          <KeyValueList
            items={[
              {
                label: "Task",
                value: isErect ? "Erect" : "Dismantle (strike)",
              },
              { label: "Address", value: job.address },
              { label: "Access", value: detail.access },
              { label: "Scaffold", value: detail.spec },
            ]}
          />
        </SectionCard>

        {/* DIVIDER What you will record ------------------------- */}
        <SectionCard title="What you will record" icon={List}>
          <ItemsList
            items={detail.items.map(({ name, unit, planned }) => ({
              title: name,
              description: `${planned} ${unit} planned`,
              icon: Check,
              tone: "neutral",
            }))}
          />
        </SectionCard>
      </CardGrid>

      {/* DIVIDER Next ------------------------- */}
      <SectionCard title="Next" icon={Flag}>
        <div className="flex flex-col gap-3">
          <p className="text-muted-foreground">
            Start Job starts the labour clock for both of you. Then complete the
            safety check before any work.
          </p>

          {state === "sched" && (
            <>
              <Button
                leftIcon={<Play />}
                className="w-fit"
                disabled={!!startBlocker}
                onClick={onStart}
              >
                Start Job
              </Button>
              {startBlocker && (
                <p className="font-semibold text-warning">{startBlocker}</p>
              )}
            </>
          )}

          {(state === "live" || state === "paused") && (
            <Button leftIcon={<Play />} className="w-fit" onClick={onBackToJob}>
              {hasPassedSafety ? "Back to the job" : "Do the safety check"}
            </Button>
          )}

          {state === "finished" && (
            <Button leftIcon={<Check />} className="w-fit" onClick={onHandover}>
              Handover and sign-off
            </Button>
          )}

          {state === "done" && (
            <Alert variant="success">
              <Check />
              <AlertDescription>
                Closed
                {signOff
                  ? ` at ${signOff.time}. Signed by ${signOff.by}.`
                  : "."}
              </AlertDescription>
            </Alert>
          )}

          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              leftIcon={<FileText />}
              onClick={onOpenFile}
            >
              Job file
            </Button>
            {!isErect && (
              <Button to="/scaf-op/dismantle" variant="outline">
                How a dismantle works
              </Button>
            )}
            <Button
              to="/scaf-op/do-not-use"
              variant="outline"
              leftIcon={<ShieldAlert />}
            >
              Do Not Use alert
            </Button>
          </div>
        </div>
      </SectionCard>
    </>
  );
};

export default JobDetail;

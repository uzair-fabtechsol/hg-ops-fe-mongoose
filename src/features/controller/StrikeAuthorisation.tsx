// IMPORTS
import { Check, Clock, Flag, Layers, Lock, TriangleAlert } from "lucide-react";
import { useState } from "react";

import EmptyState from "@/components/common/EmptyState";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { INSPECTION_REGISTER } from "@/dummy-data/controller/inspectionRegister";
import {
  JOB_STAGES,
  SCAFFOLD_JOBS,
} from "@/dummy-data/controller/scaffoldJobs";
import { STRIKE_REVIEW } from "@/dummy-data/controller/strikeReview";
import type { StrikeStatus } from "@/types/controller";
import type { StatusBadgeItem } from "@/types/ui";

// TYPES
type StrikeAuthorisationProps = {
  scaffold: string;
};

type HoldCheck = {
  title: string;
  description: string;
  isOk: boolean;
};

// CONSTANTS
const STRIKE_REVIEW_PATH = "/controller/strike-review";

const STATUS_BADGES: Record<StrikeStatus | "blocked", StatusBadgeItem> = {
  awaiting: { label: "Awaiting authorisation", tone: "warning" },
  blocked: { label: "Blocked", tone: "danger" },
  authorised: { label: "Authorised", tone: "neutral" },
  struck: { label: "Struck", tone: "success" },
};

// CMP CMP CMP
const StrikeAuthorisation = ({ scaffold }: StrikeAuthorisationProps) => {
  // VARS
  const request = STRIKE_REVIEW.find((row) => row.scaffold === scaffold);
  const [isAuthorised, setIsAuthorised] = useState(false);

  const job = SCAFFOLD_JOBS.find((row) => row.scaffold === scaffold);
  const lastInspected = INSPECTION_REGISTER.find(
    (row) => row.scaffold === scaffold,
  )?.lastInspected;
  const isDoNotUse = job?.safety.kind === "do-not-use";

  // FUNCTIONS
  // TODO: authorise the strike through the API, the gang tablet then shows Mark Dismantled
  const handleAuthorise = () => {
    setIsAuthorised(true);
    toast.add({
      type: "success",
      title: `Strike authorised. ${job?.gang ?? "The gang"} tablet now shows Mark Dismantled.`,
    });
  };

  // JSX JSX JSX
  if (!request) {
    return (
      <PageFlexCol backButton>
        <EmptyState
          icon={Layers}
          title="This scaffold is not in strike review."
          description="It is placed here when its last roofing job is closed on the gang tablet."
          action={
            <Button to={STRIKE_REVIEW_PATH} variant="outline">
              Back to strike review
            </Button>
          }
        />
      </PageFlexCol>
    );
  }

  const isDone =
    isAuthorised || ["authorised", "struck"].includes(request.status);
  const isStruck = request.status === "struck";
  const isBlocked = !!request.hold || isDoNotUse;
  const gang = job?.gang ?? "–";

  let status = STATUS_BADGES.awaiting;
  if (isStruck) status = STATUS_BADGES.struck;
  else if (isDone) status = STATUS_BADGES.authorised;
  else if (isBlocked) status = STATUS_BADGES.blocked;

  const checks: HoldCheck[] = [
    {
      title: "Roofing complete",
      description: `${request.roofingJob} closed ${request.roofingCompleted} on the gang tablet`,
      isOk: true,
    },
    {
      title: "No approved extended hire",
      description: request.hold
        ? `${request.hold}. Resolve it first.`
        : "Hold exceptions: none for this scaffold",
      isOk: !request.hold,
    },
    {
      title: "No Do Not Use flag or open remedial action",
      description: isDoNotUse
        ? "Marked Do Not Use. Clear it under Remedial actions first."
        : "Nothing open",
      isOk: !isDoNotUse,
    },
  ];

  const stageLabel =
    JOB_STAGES.find(({ value }) => value === job?.stage)?.label ?? "–";

  return (
    <PageFlexCol backButton>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading={`Authorise strike · ${scaffold}`}
        pageDescription={`${request.site} · ${request.roofingJob} · gang ${gang}`}
        pageHeaderRightSection={<StatusBadge {...status} />}
      />

      <div className="flex flex-col gap-4">
        {isDone && (
          <Alert variant="success">
            <Check />
            <AlertDescription>
              <b>Strike authorised by the Scaff-Ops Controller.</b> The {gang}{" "}
              tablet shows Mark Dismantled
              {isStruck ? ". Already struck." : "."}
              <Button
                to={STRIKE_REVIEW_PATH}
                variant="link"
                className="ml-1 h-auto p-0"
              >
                Back to review list
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {!isDone && isBlocked && (
          <Alert variant="destructive">
            <Lock />
            <AlertDescription>
              <b>Strike blocked.</b>{" "}
              {request.hold ?? "The scaffold is marked Do Not Use"}. Resolve it
              first.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
          {/* DIVIDER Check holds ------------------------- */}
          <SectionCard title="Check holds first" icon={Lock}>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3">
                {checks.map(({ title, description, isOk }) => (
                  <div key={title} className="flex items-start gap-3">
                    {isOk ? (
                      <Check className="mt-0.5 size-4 text-success" />
                    ) : (
                      <TriangleAlert className="mt-0.5 size-4 text-destructive" />
                    )}
                    <div className="flex flex-col">
                      <b>{title}</b>
                      <span className="text-muted-foreground">
                        {description}
                      </span>
                    </div>
                  </div>
                ))}

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 size-4 text-warning" />
                  <div className="flex flex-col">
                    <b>Final inspection</b>
                    <span className="text-muted-foreground">
                      Last inspected {lastInspected ?? "never"}. Not required
                      before strike.
                    </span>
                  </div>
                </div>
              </div>

              <Alert variant="warning">
                <Flag />
                <AlertDescription>
                  Authorisation is a deliberate action by you. Nothing is struck
                  automatically.
                </AlertDescription>
              </Alert>

              <div className="flex flex-wrap justify-end gap-3">
                <Button
                  to="/controller/strike-review?tab=hold-exceptions"
                  variant="outline"
                >
                  Add a hold instead
                </Button>
                <Button
                  leftIcon={<Check />}
                  disabled={isDone || isBlocked}
                  onClick={handleAuthorise}
                >
                  Authorise strike
                </Button>
              </div>
            </div>
          </SectionCard>

          {/* DIVIDER Scaffold ------------------------- */}
          <SectionCard title="Scaffold" icon={Layers}>
            <KeyValueList
              items={[
                { label: "Stage", value: stageLabel },
                { label: "Last inspection", value: lastInspected ?? "none" },
                { label: "Roofing job", value: request.roofingJob },
                { label: "Placed", value: request.placed },
              ]}
            />
          </SectionCard>
        </div>
      </div>
    </PageFlexCol>
  );
};

export default StrikeAuthorisation;

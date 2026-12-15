// IMPORTS
import { Camera, Check, Clock, Download, Flag, Layers } from "lucide-react";
import { useState } from "react";

import BackButton from "@/components/common/BackButton";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import Timeline from "@/components/common/Timeline";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  SCAFFOLD_STAGE_STEP,
  SCAFFOLD_STATUS_BADGES,
  SCAFFOLD_STEPS,
} from "@/constants/scaffoldRequest";
import type { ScaffoldRequestDetail, ScaffoldStage } from "@/types/planner";
import type { TimelineItem } from "@/types/ui";
import { getCurrentTime } from "@/utils/date";

import ScaffoldApprovalDialog from "./ScaffoldApprovalDialog";

// TYPES
type ScaffoldRequestReviewProps = {
  request: ScaffoldRequestDetail;
  onBack: () => void;
  // Moves the request to a new status and adds an entry to its history
  onStatusChange: (status: ScaffoldStage, entry: TimelineItem) => void;
};

// HELPER FUNCTIONS
const getStamp = () =>
  `${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" })} ${getCurrentTime()}`;

// CMP CMP CMP
const ScaffoldRequestReview = ({
  request,
  onBack,
  onStatusChange,
}: ScaffoldRequestReviewProps) => {
  // VARS
  const [isApprovalOpen, setIsApprovalOpen] = useState(false);

  const { status } = request;
  const currentStep = SCAFFOLD_STAGE_STEP[status];

  const details = [
    { label: "Location", value: request.location },
    { label: "Rough height", value: request.height },
    { label: "Rough width / length", value: request.width },
    ...(request.depth ? [{ label: "Rough depth", value: request.depth }] : []),
    { label: "Needed by", value: request.neededBy },
    {
      label: "Requirements",
      value: request.requirements.length
        ? request.requirements.join(", ")
        : "None ticked",
    },
    { label: "Details", value: request.notes || "None" },
    { label: "Linked job", value: `${request.job} · ${request.client}` },
  ];

  // FUNCTIONS
  // TODO: send the variation to the client through the API
  const handleSendToClient = () => {
    onStatusChange("client", {
      title: `${getStamp()} · Sent to client for approval`,
      description: "Planner reviewed the photos and details",
    });
    toast.add({ type: "success", title: "Sent to the client for approval" });
  };

  // TODO: move the request into Unallocated Scaffolding through the API
  const handleApprove = (source: string, approvedBy: string) => {
    onStatusChange("approved", {
      title: `${getStamp()} · Client approved`,
      description: `Approved by ${approvedBy} via ${source}. Recorded by the planner`,
      tone: "success",
    });
    toast.add({
      type: "success",
      title: "Approved. Moved into Unallocated Scaffolding.",
    });
  };

  const handleDecline = () => {
    onStatusChange("declined", {
      title: `${getStamp()} · Client declined`,
      description: "Declined by the client",
      tone: "danger",
    });
    toast.add({ type: "success", title: "Recorded as declined" });
  };

  // TODO: build the one-page client summary with the photos and measurements
  const handleDownload = () => {
    toast.add({
      type: "success",
      title: `Downloaded ${request.ref}-client-summary`,
    });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <BackButton onBack={onBack} label="Back to scaffold requests" />

      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading={`${request.ref} · ${request.address}`}
        pageDescription={`Scaffold variation for ${request.job} raised by ${request.raisedBy}. The client must approve it before it reaches the Controller.`}
        pageHeaderRightSection={
          <StatusBadge {...SCAFFOLD_STATUS_BADGES[status]} />
        }
      />

      <div className="flex flex-col gap-4">
        {/* DIVIDER Steps ------------------------- */}
        <div className="flex flex-wrap gap-2">
          {SCAFFOLD_STEPS.map((step, index) => {
            const isDeclinedStep =
              status === "declined" && index === currentStep;
            let variant: "success" | "default" | "danger" | "outline" =
              "outline";

            if (isDeclinedStep) variant = "danger";
            else if (index < currentStep) variant = "success";
            else if (index === currentStep) variant = "default";

            return (
              <Badge key={step} variant={variant}>
                {index + 1} {step}
              </Badge>
            );
          })}
        </div>

        {status === "approved" && (
          <Alert variant="success">
            <Check />
            <AlertDescription>
              <b>Client approved.</b> The request moved into Unallocated
              Scaffolding automatically. The Scaff-Ops Controller will allocate
              a gang.
            </AlertDescription>
          </Alert>
        )}

        {status === "erecting" && (
          <Alert variant="info">
            <Layers />
            <AlertDescription>
              <b>Allocated.</b> The scaffolders are erecting it. You are told
              when the Controller passes the handover inspection.
            </AlertDescription>
          </Alert>
        )}

        {status === "ready" && (
          <Alert variant="success">
            <Check />
            <AlertDescription>
              <b>Handed over.</b> {request.job} can now be scheduled.
            </AlertDescription>
          </Alert>
        )}

        {status === "declined" && (
          <Alert variant="destructive">
            <Flag />
            <AlertDescription>
              <b>Client declined.</b> Nothing goes to the Controller. The gang
              can resume the job.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
          <div className="flex flex-col gap-4">
            {/* DIVIDER Request details ------------------------- */}
            <SectionCard title="Request details" icon={Layers}>
              <div className="flex flex-col gap-3">
                <KeyValueList items={details} />
                <p className="text-muted-foreground">
                  Measurements are approximate, from the site. The Controller
                  confirms on survey.
                </p>
              </div>
            </SectionCard>

            {/* DIVIDER Photos ------------------------- */}
            <SectionCard
              title="Photos from site"
              icon={Camera}
              action={
                <span className="text-muted-foreground">
                  {request.photos} taken
                </span>
              }
            >
              <div className="flex flex-wrap gap-3">
                {Array.from({ length: request.photos }, (_, index) => (
                  // NOTE: the real photos come from the API, so a placeholder stands in
                  <div
                    key={index}
                    className="flex h-24 w-36 items-center justify-center rounded-lg border bg-muted text-muted-foreground"
                  >
                    <Camera className="size-6" />
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          <div className="flex flex-col gap-4">
            {/* DIVIDER Next step ------------------------- */}
            <SectionCard title="Next step" icon={Flag}>
              <div className="flex flex-col gap-3">
                {status === "planner" && (
                  <>
                    <p className="text-muted-foreground">
                      Check the details and photos. Then send the variation to
                      the client for approval.
                    </p>
                    <Button onClick={handleSendToClient}>
                      Send to client for approval
                    </Button>
                  </>
                )}

                {status === "client" && (
                  <>
                    <p className="text-muted-foreground">
                      Record the client answer from Connect or email. Approval
                      moves it straight into Unallocated Scaffolding.
                    </p>
                    <Button onClick={() => setIsApprovalOpen(true)}>
                      Client approved
                    </Button>
                    <Button variant="destructive" onClick={handleDecline}>
                      Client declined
                    </Button>
                  </>
                )}

                {status === "approved" && (
                  <p className="text-muted-foreground">
                    Done. Waiting for the Controller to allocate a gang.
                  </p>
                )}

                {status === "erecting" && (
                  <p className="text-muted-foreground">
                    The scaffolders have it. Nothing for you to do until it is
                    handed over.
                  </p>
                )}

                {status === "ready" && (
                  <p className="text-muted-foreground">
                    Done. The scaffold is handed over and tagged.
                  </p>
                )}

                {status === "declined" && (
                  <p className="text-muted-foreground">
                    Closed. No scaffold will be built.
                  </p>
                )}
              </div>
            </SectionCard>

            {/* DIVIDER Client summary ------------------------- */}
            <SectionCard title="Client summary" icon={Download}>
              <div className="flex flex-col gap-3">
                <p className="text-muted-foreground">
                  A clear one-page summary with the photos and measurements to
                  send to the client.
                </p>
                <Button
                  variant="outline"
                  leftIcon={<Download />}
                  onClick={handleDownload}
                >
                  Download client summary
                </Button>
              </div>
            </SectionCard>

            {/* DIVIDER History ------------------------- */}
            <SectionCard title="History" icon={Clock}>
              <Timeline items={request.history} />
            </SectionCard>
          </div>
        </div>
      </div>

      <ScaffoldApprovalDialog
        open={isApprovalOpen}
        onOpenChange={setIsApprovalOpen}
        onApprove={handleApprove}
      />
    </PageFlexCol>
  );
};

export default ScaffoldRequestReview;

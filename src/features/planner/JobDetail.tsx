// IMPORTS
import { useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import PageTabs from "@/components/common/PageTabs";
import StatusBadge from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import type { JobDetailData } from "@/types/planner";

import ConnectChecklist from "./ConnectChecklist";
import JobDetailAssetsTab from "./JobDetailAssetsTab";
import JobDetailAuditTab from "./JobDetailAuditTab";
import JobDetailCostsTab from "./JobDetailCostsTab";
import JobDetailDocumentsTab from "./JobDetailDocumentsTab";
import JobDetailHistoryTab from "./JobDetailHistoryTab";
import JobDetailOverviewTab from "./JobDetailOverviewTab";
import JobDetailScaffoldTab from "./JobDetailScaffoldTab";
import JobDetailSorTab from "./JobDetailSorTab";
import JobDetailVariationsTab from "./JobDetailVariationsTab";
import JobDetailVisitsTab from "./JobDetailVisitsTab";
import JobFollowUpDialog from "./JobFollowUpDialog";

// TYPES
type JobDetailProps = {
  job: JobDetailData;
};

// CONSTANTS
const STAGES = ["Unallocated", "Scheduled", "Live", "Done"];

// CMP CMP CMP
const JobDetail = ({ job }: JobDetailProps) => {
  // VARS
  const [isFollowUpOpen, setIsFollowUpOpen] = useState(false);

  const isPrivate = job.kind === "private";

  const tabs = [
    {
      value: "overview",
      label: "Overview",
      content: (
        <JobDetailOverviewTab
          job={job}
          onFollowUp={() => setIsFollowUpOpen(true)}
        />
      ),
    },
    {
      value: "history",
      label: `History · ${job.history.length}`,
      content: <JobDetailHistoryTab job={job} />,
    },
    {
      value: "visits",
      label: `Visits · ${job.visits.length}`,
      content: <JobDetailVisitsTab job={job} />,
    },
    {
      value: "sor",
      label: isPrivate ? "Price" : `SOR lines · ${job.sorLines.length}`,
      content: <JobDetailSorTab job={job} />,
    },
    {
      value: "assets",
      label: `Assets · ${job.assets.length}`,
      content: <JobDetailAssetsTab job={job} />,
    },
    {
      value: "variations",
      label: `Variations · ${job.variations.length}`,
      content: <JobDetailVariationsTab job={job} />,
    },
    {
      value: "scaffold",
      label: `Scaffold · ${job.scaffold.length}`,
      content: <JobDetailScaffoldTab job={job} />,
    },
    {
      value: "documents",
      label: `Documents · ${job.documents.length}`,
      content: <JobDetailDocumentsTab job={job} />,
    },
    {
      value: "costs",
      label: "Costs",
      content: <JobDetailCostsTab job={job} />,
    },
    {
      value: "audit",
      label: `Operative audit · ${job.operativeEvents.length}`,
      content: <JobDetailAuditTab job={job} />,
    },
    // The Connect checklist only exists for jobs that came from Connect
    ...(isPrivate
      ? []
      : [
          {
            value: "connect",
            label: "Connect update",
            content: <ConnectChecklist job={job} />,
          },
        ]),
  ];

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol backButton>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading={
          <span
            className="block truncate"
            title={`${job.ref} · ${job.address}`}
          >
            {job.ref} · {job.address}
          </span>
        }
        pageDescription={`${job.client} · ${job.contract} · ${job.priority} · ${isPrivate ? "" : "deadline "}${job.deadline}`}
        pageHeaderRightSection={
          <div className="flex flex-wrap justify-end gap-2">
            <Badge variant={isPrivate ? "warning" : "default"}>
              {isPrivate ? "PRIVATE" : "CONNECT"}
            </Badge>
            {job.connectStatus && (
              <StatusBadge
                label={`Connect: ${job.connectStatus}`}
                tone="neutral"
              />
            )}
            <StatusBadge {...job.hgStatus} />
            <StatusBadge {...job.reviewStatus} />
          </div>
        }
      />

      <div className="flex flex-col gap-6">
        {/* DIVIDER Where the job is in its life ------------------------- */}
        <div className="flex flex-wrap items-center gap-2">
          {STAGES.map((stage, index) => (
            <Badge
              key={stage}
              variant={
                index < job.stage
                  ? "success"
                  : index === job.stage
                    ? "default"
                    : "outline"
              }
            >
              {stage}
            </Badge>
          ))}
        </div>

        {/* DIVIDER Tabs ------------------------- */}
        <PageTabs tabs={tabs} />

        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>

      <JobFollowUpDialog
        open={isFollowUpOpen}
        onOpenChange={setIsFollowUpOpen}
      />
    </PageFlexCol>
  );
};

export default JobDetail;

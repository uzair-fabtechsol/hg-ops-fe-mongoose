// IMPORTS
import {
  Calendar,
  Clock,
  FileText,
  Flag,
  Layers,
  Link as LinkIcon,
  Plus,
  Check,
  User,
} from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import ItemsList from "@/components/common/ItemsList";
import KeyValueList from "@/components/common/KeyValueList";
import SectionCard from "@/components/common/SectionCard";
import { Checkbox } from "@/components/ui/checkbox";
import type { JobDetailData } from "@/types/planner";
import type { ItemsListItem, MetricItem } from "@/types/ui";
import { formatMoney } from "@/utils/format";

import JobLocationDetails from "./JobLocationDetails";

// TYPES
type JobDetailOverviewTabProps = {
  job: JobDetailData;
  onFollowUp: () => void;
};

// HELPER FUNCTIONS
const getSummary = (job: JobDetailData): MetricItem[] => {
  const isPrivate = job.kind === "private";

  return [
    {
      label: isPrivate ? "HG-Ops reference" : "Original Connect reference",
      value: job.ref,
    },
    {
      label: "Job type",
      value: isPrivate ? "Private fixed-price job" : "Connect work order",
    },
    { label: isPrivate ? "Customer" : "Client", value: job.client },
    { label: "Contract", value: job.contract },
    { label: "Address", value: job.address },
    { label: "Priority", value: job.priority },
    { label: isPrivate ? "Target date" : "Deadline", value: job.deadline },
    { label: "Gang", value: job.gang },
    { label: "Access notes", value: job.accessNotes },
    {
      label: isPrivate ? "Fixed price" : "Job value",
      value: `${formatMoney(job.value)} excl. VAT`,
    },
    { label: "Created", value: job.created },
  ];
};

const getReviewChecks = (job: JobDetailData) => [
  { label: "Photos", detail: `${job.photoCount} before / after` },
  job.kind === "private"
    ? { label: "Price", detail: `Fixed price ${formatMoney(job.value)}` }
    : {
        label: "SOR items",
        detail: `${job.sorLines.length} of ${job.sorLines.length} recorded`,
      },
  { label: "Materials", detail: "recorded on tablet" },
  { label: "Time", detail: `${job.people.length} operatives` },
];

const getLinkedItems = (job: JobDetailData): ItemsListItem[] => [
  ...job.variations.map(({ ref, value }): ItemsListItem => ({
    title: `${ref} · variation`,
    description: `${value} · approved`,
    icon: FileText,
    tone: "info",
  })),
  ...job.scaffold.map(({ ref, detail }): ItemsListItem => ({
    title: ref,
    description: detail,
    icon: Layers,
    tone: "warning",
  })),
];

// CMP CMP CMP
const JobDetailOverviewTab = ({
  job,
  onFollowUp,
}: JobDetailOverviewTabProps) => {
  // VARS
  const isPrivate = job.kind === "private";
  const linkedItems = getLinkedItems(job);

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
      <div className="flex flex-col gap-4">
        {/* DIVIDER Job summary ------------------------- */}
        <SectionCard title="Job summary" icon={Flag}>
          <div className="space-y-4">
            <KeyValueList items={getSummary(job)} />
            <JobLocationDetails location={job.location} />
          </div>
        </SectionCard>

        {/* DIVIDER Description ------------------------- */}
        <SectionCard title="Description of works" icon={FileText}>
          <p>{job.description}</p>
        </SectionCard>

        {/* DIVIDER Contacts ------------------------- */}
        <SectionCard
          title={isPrivate ? "Customer" : "Client and site contacts"}
          icon={User}
        >
          <KeyValueList items={job.contacts} />
        </SectionCard>
      </div>

      <div className="flex flex-col gap-4">
        {/* DIVIDER Review status ------------------------- */}
        <SectionCard title="Review status" icon={Check}>
          {job.stage === 3 ? (
            <div className="flex flex-col gap-3">
              {getReviewChecks(job).map(({ label, detail }) => (
                <label key={label} className="flex items-center gap-2">
                  <Checkbox checked disabled />
                  <span>
                    {label}{" "}
                    <span className="text-muted-foreground">{detail}</span>
                  </span>
                </label>
              ))}

              <AppButton
                to="/planner/completion-review"
                leftIcon={<AppIcon icon={Check} inheritColor />}
                className="w-fit"
              >
                Go to review
              </AppButton>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-muted-foreground">
                Not started. Review begins once the first visit is completed.
              </p>
              <AppButton
                to="/planner/planning-board"
                leftIcon={<AppIcon icon={Calendar} inheritColor />}
                className="w-fit"
              >
                Schedule on the board
              </AppButton>
            </div>
          )}
        </SectionCard>

        {/* DIVIDER Actions ------------------------- */}
        <SectionCard title="Actions" icon={Flag}>
          <div className="flex flex-wrap gap-3">
            {job.stage >= 2 && (
              <AppButton
                variant="outline"
                leftIcon={<AppIcon icon={Plus} inheritColor />}
                onClick={onFollowUp}
              >
                Create follow-up visit
              </AppButton>
            )}
            {!isPrivate && (
              <AppButton
                to="?tab=connect"
                variant="outline"
                leftIcon={<AppIcon icon={LinkIcon} inheritColor />}
              >
                Connect update checklist
              </AppButton>
            )}
            <AppButton
              to={`/planner/job-history/${job.ref}`}
              variant="outline"
              leftIcon={<AppIcon icon={Clock} inheritColor />}
            >
              Job history
            </AppButton>
            <AppButton
              to="/planner/variations"
              variant="outline"
              leftIcon={<AppIcon icon={FileText} inheritColor />}
            >
              Variations
            </AppButton>
            <AppButton
              to="/planner/scaffold-requests"
              variant="outline"
              leftIcon={<AppIcon icon={Layers} inheritColor />}
            >
              Scaffold requests
            </AppButton>
          </div>
        </SectionCard>

        {/* DIVIDER Linked ------------------------- */}
        <SectionCard title="Linked" icon={LinkIcon}>
          {linkedItems.length > 0 ? (
            <ItemsList items={linkedItems} />
          ) : (
            <p className="text-muted-foreground">
              No variations or scaffold on this job.
            </p>
          )}
        </SectionCard>
      </div>
    </div>
  );
};

export default JobDetailOverviewTab;

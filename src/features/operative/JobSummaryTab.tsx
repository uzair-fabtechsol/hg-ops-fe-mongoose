// IMPORTS
import {
  Camera,
  File,
  Key,
  MapPin,
  Package,
  Pencil,
  Shield,
  Tag,
} from "lucide-react";

import AppTable from "@/components/common/AppTable";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import SectionCard from "@/components/common/SectionCard";
import VisitSummaryCard from "./VisitSummaryCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { OperativeJob, OperativeSorLine } from "@/types/operative";
import type { AppTableColumn } from "@/types/ui";
import { formatExactMoney } from "@/utils/format";

// TYPES
type JobSummaryTabProps = {
  job: OperativeJob;
  visitId: string;
  // Opens another tab of the job, for example "beforePhotos"
  onOpenTab: (tab: string) => void;
};

// CMP CMP CMP
const JobSummaryTab = ({ job, visitId, onOpenTab }: JobSummaryTabProps) => {
  // VARS
  const { address, access, slot, priority, scaffold, description, sorLines } =
    job;

  // FUNCTIONS
  const columns: AppTableColumn<OperativeSorLine>[] = [
    {
      key: "code",
      label: "Code",
      render: ({ code }) => <span className="font-semibold">{code}</span>,
    },
    { key: "description", label: "Description" },
    {
      key: "quantity",
      label: "Qty",
      align: "right",
      render: ({ quantity, unit }) => `${quantity} ${unit}`,
    },
    {
      key: "rate",
      label: "Value",
      align: "right",
      render: ({ quantity, rate }) => formatExactMoney(quantity * rate),
    },
  ];

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <Alert variant="info">
        <Key />
        <AlertDescription>
          Start/End Job is done by your Operative Leader. Clock yourself in on
          the{" "}
          <Button
            onClick={() => onOpenTab("clock")}
            variant="link"
            className="h-auto p-0 text-sm"
          >
            Clock
          </Button>{" "}
          tab.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <SectionCard title="Address & access" icon={MapPin}>
          <KeyValueList
            items={[
              { label: "Address", value: address },
              { label: "Access", value: access },
              { label: "Slot", value: `${slot} · ${priority}` },
              { label: "Scaffold", value: scaffold },
            ]}
          />
        </SectionCard>

        <SectionCard title="Description" icon={File}>
          <p>{description}</p>
        </SectionCard>
      </div>

      <SectionCard
        title="Agreed SOR codes"
        icon={Tag}
        action={
          <Button
            variant="link"
            className="h-auto p-0 text-sm"
            onClick={() => onOpenTab("sor")}
          >
            Open SOR
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <AppTable columns={columns} data={sorLines} />
          <div className="flex items-center justify-between border-t pt-3">
            <span className="font-bold">Job value</span>
            <span className="font-bold">{job.value}</span>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="RAMS for this job"
        icon={Shield}
        action={
          <Button
            variant="link"
            className="h-auto p-0 text-sm"
            onClick={() => onOpenTab("rams")}
          >
            Read the RAMS
          </Button>
        }
      >
        <p className="text-muted-foreground">
          Your leader completes the safety check before work starts. Read the
          questions now so you know the site risks.
        </p>
      </SectionCard>

      <VisitSummaryCard visitId={visitId} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        <Button
          variant="outline"
          leftIcon={<Camera />}
          onClick={() => onOpenTab("beforePhotos")}
        >
          Before photos
        </Button>
        <Button
          variant="outline"
          leftIcon={<Camera />}
          onClick={() => onOpenTab("afterPhotos")}
        >
          After photos
        </Button>
        <Button
          variant="outline"
          leftIcon={<Pencil />}
          onClick={() => onOpenTab("leaderNotes")}
        >
          Leader notes
        </Button>
        <Button leftIcon={<Package />} onClick={() => onOpenTab("materials")}>
          Materials
        </Button>
      </div>

      <p className="text-muted-foreground">
        Not available to operatives: Start/End Job, follow-up forms, pay or cost
        views.
      </p>
    </PageFlexCol>
  );
};

export default JobSummaryTab;

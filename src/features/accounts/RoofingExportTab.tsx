// IMPORTS
import {
  Check,
  Download,
  FileCheck,
  Layers,
  Lock,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/components/ui/toast";
import { ROOFING_EXPORT_JOBS } from "@/dummy-data/accounts/roofingExport";
import type { ExportJob } from "@/types/accounts";
import type { AppTableColumn, StatusBadgeItem } from "@/types/ui";
import { buildXeroCsv } from "@/utils/accounts";
import { downloadTextFile } from "@/utils/file";
import { formatMoney } from "@/utils/format";

import RaiseWithPlannerDialog from "./RaiseWithPlannerDialog";

// CONSTANTS
const STATUS_BADGES: Record<ExportJob["status"], StatusBadgeItem> = {
  ready: { label: "Verified", tone: "success" },
  invoiced: { label: "Invoiced", tone: "neutral" },
};

const BATCH_PREFIX = "XERO-20-OCT-2026";

// Sample "today" shown on exported jobs
const TODAY = "20 Oct";

// HELPER FUNCTIONS
// Exported jobs are greyed out
const dim = (job: ExportJob, content: React.ReactNode) =>
  job.exportedOn ? <span className="opacity-55">{content}</span> : content;

// CMP CMP CMP
const RoofingExportTab = () => {
  // VARS
  const [jobs, setJobs] = useState(ROOFING_EXPORT_JOBS);
  const [selectedIds, setSelectedIds] = useState(
    () => new Set(ROOFING_EXPORT_JOBS.map(({ id }) => id)),
  );
  const [exportCount, setExportCount] = useState(0);
  const [raiseId, setRaiseId] = useState<string | null>(null);
  const [downloadedMessage, setDownloadedMessage] = useState("");

  const available = jobs.filter(({ exportedOn }) => !exportedOn);
  const exported = jobs.filter(({ exportedOn }) => exportedOn);
  const selected = available.filter(({ id }) => selectedIds.has(id));
  const selectedValue = selected.reduce((sum, { value }) => sum + value, 0);
  const areAllSelected =
    available.length > 0 && selected.length === available.length;

  // FUNCTIONS
  const handleToggleAll = () =>
    setSelectedIds(
      areAllSelected ? new Set() : new Set(available.map(({ id }) => id)),
    );

  const handleToggleJob = (id: string, isChecked: boolean) =>
    setSelectedIds((current) => {
      const next = new Set(current);

      if (isChecked) next.add(id);
      else next.delete(id);

      return next;
    });

  // TODO: mark the jobs as exported through the API once the backend is available
  const handleDownload = () => {
    const batch =
      exportCount === 0 ? BATCH_PREFIX : `${BATCH_PREFIX}-${exportCount + 1}`;

    downloadTextFile(`${batch}.csv`, buildXeroCsv(selected), "text/csv");

    setJobs((current) =>
      current.map((job) =>
        selectedIds.has(job.id) && !job.exportedOn
          ? { ...job, exportedOn: TODAY, batch }
          : job,
      ),
    );
    setSelectedIds(new Set());
    setExportCount((current) => current + 1);
    setDownloadedMessage(
      `${batch} downloaded. ${selected.length} ${selected.length === 1 ? "job" : "jobs"} marked as exported.`,
    );
  };

  // TODO: send the problem to the planner through the API once the backend is available
  const handleRaise = () => {
    setJobs((current) => current.filter(({ id }) => id !== raiseId));
    setSelectedIds((current) => {
      const next = new Set(current);
      next.delete(raiseId ?? "");

      return next;
    });
    toast.add({ type: "success", title: "Raised with the Roofing Planner" });
  };

  const columns: AppTableColumn<ExportJob>[] = [
    {
      key: "select",
      label: "",
      render: (job) => (
        <Checkbox
          aria-label={`Select ${job.id}`}
          checked={selectedIds.has(job.id)}
          disabled={!!job.exportedOn}
          onCheckedChange={(checked) => handleToggleJob(job.id, checked)}
        />
      ),
    },
    {
      key: "id",
      label: "Job ref",
      render: (job) =>
        dim(job, <span className="font-semibold">{job.id}</span>),
    },
    {
      key: "address",
      label: "Site",
      render: (job) => dim(job, job.address),
    },
    {
      key: "client",
      label: "Client",
      render: (job) => dim(job, job.client),
    },
    {
      key: "sor",
      label: "SOR lines",
      render: (job) => dim(job, `${job.sor.length} lines`),
    },
    {
      key: "value",
      label: "Value",
      align: "right",
      render: (job) => dim(job, formatMoney(job.value)),
    },
    {
      key: "status",
      label: "Status",
      render: (job) =>
        job.exportedOn ? (
          <StatusBadge label={`Exported ${job.exportedOn}`} tone="neutral" />
        ) : (
          <StatusBadge {...STATUS_BADGES[job.status]} />
        ),
    },
    {
      key: "action",
      label: "",
      align: "right",
      render: (job) =>
        job.exportedOn ? (
          <span className="text-muted-foreground">{job.batch}</span>
        ) : job.status === "ready" ? (
          <Button variant="destructive" onClick={() => setRaiseId(job.id)}>
            Raise with a planner
          </Button>
        ) : null,
    },
  ];

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Xero CSV export"
        pageDescription="Verified roofing jobs with SOR detail. Each job exports once. Accounts cannot edit job data."
        pageHeaderRightSection={
          <Badge variant="secondary" className="h-auto gap-1.5">
            <Lock /> Read only
          </Badge>
        }
      />

      <div className="flex flex-col gap-4">
        <Alert>
          <TriangleAlert />
          <AlertDescription>
            <b>One export per job.</b> Exported jobs are greyed out and cannot
            be selected. Wrong figure? Use <b>Raise with a planner</b>.
          </AlertDescription>
        </Alert>

        <CardGrid columns={4}>
          <StatCard
            label="Selected"
            value={selected.length}
            icon={Check}
            description="jobs ticked"
          />
          <StatCard
            label="Selected value"
            value={formatMoney(selectedValue)}
            icon={FileCheck}
            description="excl. VAT"
          />
          <StatCard
            label="Available"
            value={available.length}
            icon={Layers}
            description="verified, not exported"
          />
          <StatCard
            label="Already exported"
            value={exported.length}
            icon={Download}
            description="disabled below"
          />
        </CardGrid>

        <SectionCard
          title="Jobs"
          icon={Download}
          action={
            <label className="flex cursor-pointer items-center gap-2 font-semibold">
              <Checkbox
                checked={areAllSelected}
                disabled={available.length === 0}
                onCheckedChange={handleToggleAll}
              />
              Select all available
            </label>
          }
        >
          {jobs.length === 0 ? (
            <p className="text-muted-foreground">
              No verified jobs yet. They appear when the planner verifies a
              completed job.
            </p>
          ) : (
            <AppTable columns={columns} data={[...available, ...exported]} />
          )}
        </SectionCard>

        <SectionCard title="Download Xero-compatible CSV" icon={Download}>
          <div className="flex flex-wrap items-center gap-4">
            <p className="min-w-64 flex-1 text-muted-foreground">
              Selected jobs are marked exported when you download. Re-export of
              the same job is refused.
            </p>
            <Button
              leftIcon={<Download />}
              disabled={selected.length === 0}
              onClick={handleDownload}
            >
              Download CSV
            </Button>
          </div>
        </SectionCard>

        {downloadedMessage && (
          <Alert variant="success">
            <Check />
            <AlertDescription>{downloadedMessage}</AlertDescription>
          </Alert>
        )}
      </div>

      <RaiseWithPlannerDialog
        jobId={raiseId}
        onClose={() => setRaiseId(null)}
        onSubmit={handleRaise}
      />
    </PageFlexCol>
  );
};

export default RoofingExportTab;

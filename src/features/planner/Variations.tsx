// IMPORTS
import {
  Camera,
  Check,
  FileText,
  Link as LinkIcon,
  Plus,
  TriangleAlert,
  Upload,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import AppTable from "@/components/common/AppTable";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import type { AppTableColumn, StatusTone } from "@/types/ui";
import { formatMoney } from "@/utils/format";

// TYPES
type VariationStatus = "draft" | "submitted" | "approved";

type VariationFilter = "all" | VariationStatus;

type Variation = {
  id: string;
  job: string;
  address: string;
  description: string;
  value: number;
  status: VariationStatus;
  // How many evidence files are attached
  evidence: number;
  // Where the approval came from, set once it is approved
  approvalSource: string;
};

// CONSTANTS
const APPROVER = "A. Rahman";

const INITIAL_VARIATIONS: Variation[] = [
  {
    id: "LBS-48177-V1",
    job: "LBS-48177",
    address: "22 Park Lane",
    description: "Extra rotten battens and felt over rear slope",
    value: 1240,
    status: "approved",
    evidence: 3,
    approvalSource:
      "Connect approval email, 19 Oct 2026 (verified by A. Rahman)",
  },
  {
    id: "LBS-48140-V1",
    job: "LBS-48140",
    address: "3 Hill Rd",
    description: "Chimney flaunching replacement",
    value: 680,
    status: "submitted",
    evidence: 2,
    approvalSource: "",
  },
  {
    id: "LBS-48102-V1",
    job: "LBS-48102",
    address: "9 Cross St",
    description: "Additional valley gutter repair",
    value: 415,
    status: "draft",
    evidence: 0,
    approvalSource: "",
  },
];

const STATUS_BADGES: Record<
  VariationStatus,
  { label: string; tone: StatusTone }
> = {
  approved: { label: "Approved", tone: "success" },
  submitted: { label: "Submitted in Connect", tone: "warning" },
  draft: { label: "Draft", tone: "neutral" },
};

const FILTER_OPTIONS: { value: VariationFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "submitted", label: "Submitted" },
  { value: "approved", label: "Approved" },
];

const STEPS: { label: string; status: VariationStatus }[] = [
  { label: "1 Draft", status: "draft" },
  { label: "2 Submit in Connect", status: "submitted" },
  { label: "3 Approved", status: "approved" },
];

const APPROVAL_SOURCES = [
  "Connect status screenshot",
  "Client email",
  "Client purchase order",
].map((source) => ({ value: source, label: source }));

// Index of the step a variation has reached
const STATUS_STEP: Record<VariationStatus, number> = {
  draft: 0,
  submitted: 1,
  approved: 2,
};

const COLUMNS: AppTableColumn<Variation>[] = [
  {
    key: "id",
    label: "Variation",
    render: ({ id, description }) => (
      <div className="flex flex-col">
        <span className="font-semibold">{id}</span>
        <span className="text-muted-foreground">{description}</span>
      </div>
    ),
  },
  {
    key: "job",
    label: "Job",
    render: ({ job, address }) => (
      <div className="flex flex-col">
        <span>{job}</span>
        <span className="text-muted-foreground">{address}</span>
      </div>
    ),
  },
  {
    key: "value",
    label: "Value",
    align: "right",
    render: ({ value }) => formatMoney(value),
  },
  {
    key: "status",
    label: "Status",
    render: ({ status }) => <StatusBadge {...STATUS_BADGES[status]} />,
  },
  {
    key: "work",
    label: "Work",
    render: ({ status }) =>
      status === "approved" ? (
        <StatusBadge label="Can proceed" tone="success" />
      ) : (
        <StatusBadge label="Blocked" tone="danger" />
      ),
  },
];

// CMP CMP CMP
const Variations = () => {
  // VARS
  const [variations, setVariations] = useState(INITIAL_VARIATIONS);
  const [filter, setFilter] = useState<VariationFilter>("all");
  const [selectedId, setSelectedId] = useState(INITIAL_VARIATIONS[0].id);
  const [approvalSource, setApprovalSource] = useState("");

  const shownVariations = variations.filter(
    ({ status }) => filter === "all" || status === filter,
  );
  // If the selected one is filtered out, the first one in the list is shown
  const selected =
    shownVariations.find(({ id }) => id === selectedId) ?? shownVariations[0];

  // FUNCTIONS
  const updateVariation = (id: string, changes: Partial<Variation>) =>
    setVariations((current) =>
      current.map((variation) =>
        variation.id === id ? { ...variation, ...changes } : variation,
      ),
    );

  const handleSelect = ({ id }: Variation) => {
    setSelectedId(id);
    setApprovalSource("");
  };

  const handleFilterChange = (next: VariationFilter) => {
    setFilter(next);
    setApprovalSource("");
  };

  // TODO: create a real draft against the chosen job once there is data to save
  const handleNewDraft = () =>
    toast.add({
      type: "info",
      title: "New draft created against selected job",
    });

  // TODO: upload a file. For now the count goes up by one.
  const handleAttach = ({ id, evidence }: Variation) => {
    updateVariation(id, { evidence: evidence + 1 });
    toast.add({ type: "success", title: "Evidence attached" });
  };

  const handleSubmit = ({ id }: Variation) => {
    updateVariation(id, { status: "submitted" });
    toast.add({
      type: "success",
      title: "Marked submitted",
      description: "Remember to submit it in Connect by hand.",
    });
  };

  // Approval needs a verified source and at least one evidence file
  const handleRecordApproval = ({ id, evidence }: Variation) => {
    if (!approvalSource) {
      toast.add({ type: "warning", title: "Choose a verified source first" });
      return;
    }

    if (evidence === 0) {
      toast.add({ type: "warning", title: "Attach evidence first" });
      return;
    }

    updateVariation(id, {
      status: "approved",
      approvalSource: `${approvalSource}, ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} (verified by ${APPROVER})`,
    });
    setApprovalSource("");
    toast.add({ type: "success", title: "Approval recorded and audited" });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Variations"
        pageDescription="Raised against the original Connect reference. Approval is recorded only with a verified source."
        pageHeaderRightSection={
          <Button leftIcon={<Plus />} onClick={handleNewDraft}>
            New variation draft
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        {/* DIVIDER Filter ------------------------- */}
        <div className="overflow-x-auto overflow-y-hidden">
          <SegmentedToggle
            options={FILTER_OPTIONS}
            value={filter}
            onChange={handleFilterChange}
            ariaLabel="Filter variations by status"
          />
        </div>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
          {/* DIVIDER Variation list ------------------------- */}
          <SectionCard title="Variation list" icon={FileText}>
            {shownVariations.length === 0 ? (
              <div className="flex flex-col items-center gap-1 py-6 text-muted-foreground">
                <FileText className="size-5" />
                No variations to show.
              </div>
            ) : (
              <AppTable
                columns={COLUMNS}
                data={shownVariations}
                onRowClick={handleSelect}
                isRowSelected={({ id }) => id === selected?.id}
              />
            )}
          </SectionCard>

          {/* DIVIDER Selected variation ------------------------- */}
          <SectionCard title={selected?.id ?? "Details"} icon={FileText}>
            {!selected ? (
              <div className="flex flex-col items-center gap-1 py-6 text-muted-foreground">
                <FileText className="size-5" />
                Select a variation to see details.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  {STEPS.map(({ label, status }) => {
                    const reached = STATUS_STEP[selected.status];
                    const step = STATUS_STEP[status];

                    return (
                      <Badge
                        key={label}
                        variant={
                          step === reached
                            ? "default"
                            : step < reached
                              ? "success"
                              : "secondary"
                        }
                      >
                        {label}
                      </Badge>
                    );
                  })}
                </div>

                {selected.status === "approved" ? (
                  <Alert>
                    <Check />
                    <AlertDescription>
                      <b>Approval recorded.</b> {selected.approvalSource}
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert variant="destructive">
                    <TriangleAlert />
                    <AlertDescription>
                      <b>Work blocked.</b> This variation is not approved, so
                      work on it cannot start until approval is recorded with a
                      verified source.
                    </AlertDescription>
                  </Alert>
                )}

                <KeyValueList
                  items={[
                    { label: "Original Connect ref", value: selected.job },
                    { label: "Address", value: selected.address },
                    { label: "Description", value: selected.description },
                    { label: "Value", value: formatMoney(selected.value) },
                  ]}
                />

                <Field>
                  <FieldLabel>
                    Evidence ({selected.evidence} attached)
                  </FieldLabel>
                  <div className="flex items-center gap-3 rounded-lg border p-3">
                    <span className="rounded-md bg-info-soft p-2 text-info">
                      <Camera className="size-4" />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <b>
                        {selected.evidence > 0
                          ? "Photos and quote notes"
                          : "None attached yet"}
                      </b>
                      <span className="text-muted-foreground">
                        Photos, quote, client email
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Upload />}
                      onClick={() => handleAttach(selected)}
                    >
                      Attach
                    </Button>
                  </div>
                </Field>

                {selected.status === "draft" && (
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap gap-3">
                      <Button
                        variant="outline"
                        onClick={() =>
                          toast.add({ type: "success", title: "Draft saved" })
                        }
                      >
                        Save draft
                      </Button>
                      <Button onClick={() => handleSubmit(selected)}>
                        Mark submitted in Connect
                      </Button>
                    </div>
                    <p className="text-muted-foreground">
                      You submit in Totalmobile Connect yourself. HG-Ops does
                      not post for you. See the{" "}
                      <Link
                        to="/planner/jobs"
                        className="font-semibold text-primary-light"
                      >
                        Connect checklist
                      </Link>
                      .
                    </p>
                  </div>
                )}

                {selected.status === "submitted" && (
                  <div className="flex flex-col gap-3">
                    <Field>
                      <FieldLabel htmlFor="variation-source">
                        Approval source (required)
                      </FieldLabel>
                      <Select
                        items={APPROVAL_SOURCES}
                        value={approvalSource}
                        onValueChange={(value) =>
                          setApprovalSource(value ?? "")
                        }
                      >
                        <SelectTrigger id="variation-source" className="w-full">
                          <SelectValue placeholder="Choose verified source" />
                        </SelectTrigger>
                        <SelectContent>
                          {APPROVAL_SOURCES.map(({ value, label }) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldDescription>
                        Approval cannot be recorded without a verified source
                        and an attached evidence file.
                      </FieldDescription>
                    </Field>
                    <Button
                      className="w-fit"
                      leftIcon={<Check />}
                      onClick={() => handleRecordApproval(selected)}
                    >
                      Record approval
                    </Button>
                  </div>
                )}

                {selected.status === "approved" && (
                  <Button
                    to={`/planner/jobs/${selected.job}?tab=connect`}
                    variant="outline"
                    className="w-fit"
                  >
                    <LinkIcon /> Connect checklist
                  </Button>
                )}
              </div>
            )}
          </SectionCard>
        </div>

        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>
    </PageFlexCol>
  );
};

export default Variations;

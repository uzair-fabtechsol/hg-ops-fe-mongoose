// IMPORTS
import { Check, Clock, Shield, TriangleAlert } from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import {
  INSPECTION_REGISTER,
  INSPECTORS,
} from "@/dummy-data/controller/inspectionRegister";
import type { InspectionRegisterRow } from "@/types/controller";
import type { AppTableColumn, StatCardItem, StatusTone } from "@/types/ui";

// TYPES
type RegisterFilter = "all" | "overdue" | "due-soon" | "later" | "to-review";

// CONSTANTS
const INSPECTOR_OPTIONS = INSPECTORS.map((name) => ({
  value: name,
  label: name,
}));

// HELPER FUNCTIONS
const matchesFilter = (row: InspectionRegisterRow, filter: RegisterFilter) => {
  switch (filter) {
    case "overdue":
      return row.daysLeft < 0;
    case "due-soon":
      return row.daysLeft === 0 || row.daysLeft === 1;
    case "later":
      return row.daysLeft >= 2;
    case "to-review":
      return !!row.hasReportToReview;
    default:
      return true;
  }
};

const getStatus = ({ isDoNotUse, daysLeft }: InspectionRegisterRow) => {
  let tone: StatusTone = "success";
  if (daysLeft < 0 || isDoNotUse) tone = "danger";
  else if (daysLeft <= 1) tone = "warning";

  let label = `Due in ${daysLeft} d`;
  if (isDoNotUse) label = "Do Not Use";
  else if (daysLeft < 0) label = `Overdue ${-daysLeft} d`;
  else if (daysLeft === 0) label = "Due today";

  return { label, tone };
};

const countDueIn = (rows: InspectionRegisterRow[], days: number) =>
  rows.filter(({ daysLeft }) => daysLeft === days).length;

// CMP CMP CMP
const InspectionRegisterTab = () => {
  // VARS
  const [rows, setRows] = useState(INSPECTION_REGISTER);
  const [filter, setFilter] = useState<RegisterFilter>("all");

  const doNotUse = rows.filter(({ isDoNotUse }) => isDoNotUse);

  const summary: StatCardItem[] = [
    {
      label: "Overdue / Do Not Use",
      value: rows.filter(({ daysLeft }) => daysLeft < 0).length,
      icon: TriangleAlert,
      description: "past the inspection date",
    },
    {
      label: "Due today",
      value: countDueIn(rows, 0),
      icon: Clock,
      description: "to inspect today",
    },
    {
      label: "Due in 1 day",
      value: countDueIn(rows, 1),
      icon: Clock,
      description: "to inspect tomorrow",
    },
    {
      label: "Due in 2 days",
      value: countDueIn(rows, 2),
      icon: Clock,
      description: "to inspect in 2 days",
    },
    {
      label: "Due in 3 days",
      value: countDueIn(rows, 3),
      icon: Clock,
      description: "to inspect in 3 days",
    },
  ];

  const countFilter = (value: RegisterFilter) =>
    rows.filter((row) => matchesFilter(row, value)).length;

  const filterOptions: { value: RegisterFilter; label: string }[] = [
    { value: "all", label: `All (${rows.length})` },
    { value: "overdue", label: `Overdue (${countFilter("overdue")})` },
    {
      value: "due-soon",
      label: `Due today / 1 day (${countFilter("due-soon")})`,
    },
    { value: "later", label: `2+ days (${countFilter("later")})` },
    {
      value: "to-review",
      label: `Report to review (${countFilter("to-review")})`,
    },
  ];

  const visibleRows = rows.filter((row) => matchesFilter(row, filter));

  // FUNCTIONS
  // TODO: save the inspection allocation through the API once the backend is available
  const handleAllocate = (scaffold: string, inspector: string) => {
    setRows((current) =>
      current.map((row) =>
        row.scaffold === scaffold ? { ...row, allocatedTo: inspector } : row,
      ),
    );
    toast.add({
      type: "success",
      title: `${scaffold} inspection allocated to ${inspector}. It shows on their Inspect tab.`,
    });
  };

  const columns: AppTableColumn<InspectionRegisterRow>[] = [
    {
      key: "scaffold",
      label: "Scaffold",
      render: ({ scaffold }) => (
        <span className="font-semibold">{scaffold}</span>
      ),
    },
    { key: "site", label: "Site" },
    { key: "gang", label: "Gang" },
    { key: "lastInspected", label: "Last inspected" },
    { key: "due", label: "Due" },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge {...getStatus(row)} />
          {row.hasReportToReview && (
            <StatusBadge label="Report to review" tone="neutral" />
          )}
        </div>
      ),
    },
    {
      key: "allocatedTo",
      label: "Allocated to",
      render: ({ scaffold, allocatedTo, hasReportToReview }) => (
        <div className="flex items-center gap-2">
          {allocatedTo && <StatusBadge label={allocatedTo} tone="neutral" />}

          {!hasReportToReview && (
            <Select
              items={INSPECTOR_OPTIONS}
              value={null}
              onValueChange={(value) =>
                value && handleAllocate(scaffold, value)
              }
            >
              <SelectTrigger
                aria-label={`Allocate the ${scaffold} inspection`}
                className="w-32"
              >
                <SelectValue
                  placeholder={allocatedTo ? "Reassign" : "Allocate"}
                />
              </SelectTrigger>
              <SelectContent>
                {INSPECTOR_OPTIONS.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      ),
    },
    {
      key: "action",
      label: "",
      align: "right",
      render: ({ scaffold, hasReportToReview }) =>
        hasReportToReview ? (
          <Button to="?tab=reports-to-review">Review report</Button>
        ) : (
          <Button
            to={`/controller/scaffolds/${scaffold}/inspection`}
            variant="outline"
          >
            Inspect
          </Button>
        ),
    },
  ];

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Inspection register"
        pageDescription="7 days from the actual last inspection. The gang submits a report with the dated tag photo, you mark it Pass or Fail. Extra inspections are allowed after weather or damage."
        pageHeaderRightSection={
          <Button to="?tab=reports-to-review" leftIcon={<Check />}>
            Reports to review
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        {doNotUse.length > 0 && (
          <Alert variant="destructive">
            <TriangleAlert />
            <AlertDescription>
              <b>
                {doNotUse.length}{" "}
                {doNotUse.length === 1
                  ? "scaffold is flagged"
                  : "scaffolds are flagged"}{" "}
                Do Not Use
              </b>{" "}
              ({doNotUse.map(({ scaffold }) => scaffold).join(", ")}). It shows
              here, on dashboards and on the gang&apos;s tablet.{" "}
              <Button
                to="?tab=do-not-use"
                variant="link"
                className="h-auto p-0 text-sm"
              >
                Manage
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <CardGrid columns={5}>
          {summary.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </CardGrid>

        <SectionCard title="Inspections due" icon={Shield}>
          <div className="flex flex-col gap-4">
            <div className="overflow-x-auto overflow-y-hidden">
              <SegmentedToggle
                options={filterOptions}
                value={filter}
                onChange={setFilter}
                ariaLabel="Filter the inspection register"
              />
            </div>

            <AppTable columns={columns} data={visibleRows} />

            <p className="text-muted-foreground">
              Green: more than 1 day left. Amber: due today or tomorrow. Red:
              overdue or Do Not Use. Struck scaffolds leave the register.
            </p>
          </div>
        </SectionCard>
      </div>
    </PageFlexCol>
  );
};

export default InspectionRegisterTab;

// IMPORTS
import {
  Clock,
  Lock,
  PoundSterling,
  ShieldCheck,
  Timer,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import BackButton from "@/components/common/BackButton";
import CardGrid from "@/components/common/CardGrid";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/components/ui/toast";
import type { Timesheet, TimesheetDay } from "@/types/planner";
import type { AppTableColumn, StatCardItem } from "@/types/ui";
import { formatExactMoney } from "@/utils/format";
import { getSheetDays } from "@/utils/timesheet";

// TYPES
type TimesheetDetailProps = {
  sheet: Timesheet;
  onBack: () => void;
  // Opens the audited correction screen for this operative
  onCorrect: () => void;
};

// CONSTANTS
const COLUMNS: AppTableColumn<TimesheetDay>[] = [
  { key: "label", label: "Day" },
  { key: "job", label: "Job / visit" },
  { key: "siteIn", label: "Site in" },
  { key: "siteOut", label: "Site out" },
  {
    key: "elapsed",
    label: "Elapsed",
    align: "right",
    render: ({ elapsed }) => elapsed.toFixed(1),
  },
  {
    key: "lunch",
    label: "Lunch",
    align: "right",
    render: ({ lunch }) => `−${lunch.toFixed(1)}`,
  },
  {
    key: "paid",
    label: "Paid",
    align: "right",
    render: ({ paid }) => paid.toFixed(1),
  },
];

const AUTOMATIC_CHECKS = [
  "Every day has a site in and site out",
  "30 min unpaid lunch applied to each working day",
  "Hours match visit time on completed jobs",
];

// Time that is not on a job, for example travel to site
const OTHER_HOURS = 3;

// CMP CMP CMP
const TimesheetDetail = ({
  sheet,
  onBack,
  onCorrect,
}: TimesheetDetailProps) => {
  // VARS
  const [hasCheckedRates, setHasCheckedRates] = useState(false);
  const [isApproved, setIsApproved] = useState(sheet.status === "locked");

  const days = getSheetDays(sheet);
  const hasRate = sheet.rate !== null;
  const gross = hasRate ? sheet.paidHours * sheet.rate! : null;
  const canApprove = hasCheckedRates && hasRate && !isApproved;

  const summary: StatCardItem[] = [
    {
      label: "Paid hours",
      value: sheet.paidHours.toFixed(1),
      icon: Timer,
      description: "after unpaid lunch",
    },
    {
      label: "On site (job time)",
      value: (sheet.paidHours - OTHER_HOURS).toFixed(1),
      icon: Clock,
      description: "from visit start/finish",
    },
    {
      label: "Travel / other",
      value: OTHER_HOURS.toFixed(1),
      icon: Clock,
      description: "unallocated overhead",
    },
    {
      label: hasRate ? `Gross at ${formatExactMoney(sheet.rate!)}/h` : "Gross",
      value: gross === null ? "–" : formatExactMoney(gross),
      icon: PoundSterling,
      description: hasRate ? "rate set by Admin" : "no rate on file",
    },
  ];

  // FUNCTIONS
  // TODO: lock the sheet through the API and record who approved it
  const handleApprove = () => {
    setIsApproved(true);
    toast.add({ type: "success", title: "Timesheet approved and locked" });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <BackButton onBack={onBack} label="Back to timesheets" />

      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading={`${sheet.name} · ${sheet.gang} ${sheet.role}`}
        pageDescription="Week Mon 12 – Sun 18 Oct 2026 · CIS subcontractor"
        pageHeaderRightSection={
          isApproved ? (
            <StatusBadge label="Approved & locked" tone="success" />
          ) : (
            <StatusBadge
              label={
                sheet.status === "issue" ? "Needs attention" : "To approve"
              }
              tone={sheet.status === "issue" ? "danger" : "warning"}
            />
          )
        }
      />

      <div className="flex flex-col gap-4">
        {isApproved && (
          <Alert variant="success">
            <Lock />
            <AlertDescription>
              <b>Approved and locked by Planner.</b> To change it, use an
              audited correction.
              <Button
                variant="link"
                className="ml-1 h-auto p-0"
                onClick={onCorrect}
              >
                Make an audited correction
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {sheet.issue && !isApproved && (
          <Alert variant="warning">
            <TriangleAlert />
            <AlertDescription>
              <b>{sheet.issue}.</b> Fix this before the sheet can be approved.
            </AlertDescription>
          </Alert>
        )}

        {/* DIVIDER Summary ------------------------- */}
        <CardGrid columns={4}>
          {summary.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </CardGrid>

        {/* DIVIDER Daily site time ------------------------- */}
        <SectionCard
          title="Daily site time"
          icon={Clock}
          action={
            <span className="text-muted-foreground">
              30 min unpaid lunch deducted each day
            </span>
          }
        >
          <div className="flex flex-col gap-3">
            <AppTable columns={COLUMNS} data={days} />
            <p className="text-muted-foreground">Sat 17 Oct · No work · 0.0</p>
            <p className="text-right font-bold">
              Total paid hours {sheet.paidHours.toFixed(1)}
            </p>
          </div>
        </SectionCard>

        <CardGrid columns={2}>
          {/* DIVIDER Rate check ------------------------- */}
          <SectionCard title="Rate check" icon={PoundSterling}>
            <div className="flex flex-col gap-3">
              <KeyValueList
                items={[
                  {
                    label: "Hourly rate",
                    value: hasRate ? formatExactMoney(sheet.rate!) : "not set",
                    tone: hasRate ? "neutral" : "danger",
                  },
                  { label: "Rate effective from", value: "1 Apr 2026" },
                  { label: "CIS status", value: "Verified · 20%" },
                  {
                    label: "Gross labour",
                    value: gross === null ? "–" : formatExactMoney(gross),
                  },
                ]}
              />
              <p className="text-muted-foreground">
                Rates shown to authorised office roles only. Not visible on any
                field screen.
              </p>
            </div>
          </SectionCard>

          {/* DIVIDER Checks ------------------------- */}
          <SectionCard title="Checks" icon={ShieldCheck}>
            <div className="flex flex-col gap-3">
              {AUTOMATIC_CHECKS.map((check) => (
                <label key={check} className="flex items-center gap-3">
                  <Checkbox checked disabled />
                  <span>{check}</span>
                </label>
              ))}

              <label className="flex items-start gap-3">
                <Checkbox
                  checked={hasCheckedRates || isApproved}
                  disabled={isApproved}
                  onCheckedChange={setHasCheckedRates}
                  className="mt-0.5"
                />
                <span className="flex flex-col">
                  <span className="font-semibold">
                    I have checked rates and site time
                  </span>
                  <span className="text-muted-foreground">
                    Required before approval
                  </span>
                </span>
              </label>
            </div>
          </SectionCard>
        </CardGrid>

        {/* DIVIDER Approve ------------------------- */}
        <SectionCard title="Approve this timesheet" icon={Lock}>
          <div className="flex flex-wrap items-center gap-3">
            <p className="min-w-64 flex-1 text-muted-foreground">
              Approving locks the sheet. After that it can only change through
              an audited correction with a reason.
            </p>
            <Button variant="outline" onClick={onBack}>
              Back to list
            </Button>
            <Button
              leftIcon={<Lock />}
              disabled={!canApprove}
              onClick={handleApprove}
            >
              Approve &amp; lock
            </Button>
          </div>
        </SectionCard>

        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>
    </PageFlexCol>
  );
};

export default TimesheetDetail;

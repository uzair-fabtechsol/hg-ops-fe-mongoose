// IMPORTS
import {
  Calendar,
  Check,
  Clock,
  FileText,
  Flag,
  Shield,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";

import CardGrid from "@/components/common/CardGrid";
import ItemsList from "@/components/common/ItemsList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatCard from "@/components/common/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ItemsListItem, StatCardItem } from "@/types/ui";

// TYPES
type ExceptionCategory =
  "site" | "rams" | "variation" | "overdue" | "follow-up";

type ExceptionFilter = "all" | ExceptionCategory;

type ExceptionItem = ItemsListItem & { category: ExceptionCategory };

// CONSTANTS
const SUMMARY: StatCardItem[] = [
  {
    label: "Open exceptions",
    value: 7,
    icon: TriangleAlert,
    description: "3 need action today",
  },
  {
    label: "Follow-up visits",
    value: 3,
    icon: Flag,
    description: "to create and re-allocate",
  },
  {
    label: "Blocked work",
    value: 2,
    icon: Shield,
    description: "RAMS · unapproved variation",
  },
  {
    label: "Overdue",
    value: 1,
    icon: Clock,
    description: "LBS-48102",
  },
];

const FILTER_OPTIONS: { value: ExceptionFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "site", label: "No access / Unsafe" },
  { value: "rams", label: "RAMS" },
  { value: "variation", label: "Variation" },
  { value: "overdue", label: "Overdue" },
  { value: "follow-up", label: "Follow-up" },
];

const EXCEPTIONS: ExceptionItem[] = [
  {
    category: "site",
    title: "LBS-48208 · 12 Ash Grove · No access",
    description:
      "R5 reported at 09:40. Note: “Tenant away, neighbour has no key.” Create follow-up visit and re-allocate (note is mandatory).",
    icon: TriangleAlert,
    tone: "danger",
    action: { label: "Follow-up", to: "/planner/jobs/LBS-48208" },
  },
  {
    category: "rams",
    title: "LBS-48221 · 14 Elm Rd, Leeds · RAMS critical failure",
    description:
      "R3 (Shaw / Green). Work stays blocked until reviewed and next step decided.",
    icon: Shield,
    tone: "danger",
    action: {
      label: "Review RAMS",
      to: "/planner/completion-review?tab=rams-review",
    },
  },
  {
    category: "variation",
    title: "LBS-48177 · 22 Park Lane · Variation £1,240 unapproved",
    description:
      "Work blocked until approval is recorded with a verified source.",
    icon: FileText,
    tone: "warning",
    action: { label: "Open variation", to: "/planner/variations" },
  },
  {
    category: "overdue",
    title: "LBS-48102 · 9 Cross St · Overdue 28-day",
    description: "6 days past deadline. Still in the unallocated queue.",
    icon: Clock,
    tone: "danger",
    action: { label: "Allocate", to: "?tab=jobs-waiting-for-a-gang" },
  },
  {
    category: "site",
    title: "LBS-48195 · 31 Oak St · Unsafe",
    description:
      "R1 reported scaffold ties missing. Raise a scaffold request or create follow-up with note.",
    icon: TriangleAlert,
    tone: "warning",
    action: { label: "Scaffold request", to: "/planner/scaffold-requests" },
  },
  {
    category: "follow-up",
    title: "LBS-48185 · Callback follow-up",
    description:
      "Leak reported again 2 days after completion. Original Connect reference kept.",
    icon: Flag,
    tone: "info",
    action: { label: "Open", to: "/planner/jobs/LBS-48185" },
  },
  {
    category: "follow-up",
    title: "LBS-48190 · Part complete, materials short",
    description: "R1 needs a second visit; waiting for slate delivery.",
    icon: Flag,
    tone: "info",
    action: { label: "Open", to: "/planner/jobs/LBS-48190" },
  },
];

// CMP CMP CMP
const JobsExceptionsTab = () => {
  // VARS
  const [filter, setFilter] = useState<ExceptionFilter>("all");

  const shownExceptions = EXCEPTIONS.filter(
    ({ category }) => filter === "all" || category === filter,
  );

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Exceptions queue"
        pageDescription="Problems raised from site, follow-ups and anything that needs a planner decision."
        pageHeaderRightSection={
          <Button to="/planner/planning-board" variant="outline">
            <Calendar /> Planning board
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        {/* DIVIDER Summary ------------------------- */}
        <CardGrid columns={4}>
          {SUMMARY.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </CardGrid>

        {/* DIVIDER Filter ------------------------- */}
        <div className="overflow-x-auto overflow-y-hidden">
          <SegmentedToggle
            options={FILTER_OPTIONS}
            value={filter}
            onChange={setFilter}
            ariaLabel="Filter exceptions by type"
          />
        </div>

        {/* DIVIDER Exceptions ------------------------- */}
        <Card className="rounded-lg">
          <CardContent>
            {shownExceptions.length === 0 ? (
              <div className="flex flex-col items-center gap-1 py-6 text-muted-foreground">
                <Check className="size-5" />
                <b>No exceptions.</b>
                <span>Everything in progress is on track.</span>
              </div>
            ) : (
              <ItemsList items={shownExceptions} />
            )}
          </CardContent>
        </Card>

        <p className="text-muted-foreground">Sample data.</p>
      </div>
    </PageFlexCol>
  );
};

export default JobsExceptionsTab;

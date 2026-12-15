// IMPORTS
import { ChartColumn, Layers, Lock } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import BarChart from "@/components/common/BarChart";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { STATUS_TEXT_CLASSES } from "@/constants/ui";
import {
  GROUP_VIEW_BANNER,
  GROUP_VIEW_ROWS,
  GROUP_VIEW_SUMMARY,
  GROUP_VIEW_TABLE_NOTE,
  REVENUE_BY_SOURCE,
} from "@/dummy-data/director/groupView";
import { cn } from "@/lib/utils";
import type { GroupViewRow } from "@/types/director";
import type { AppTableColumn } from "@/types/ui";

// CONSTANTS
const COLUMNS: AppTableColumn<GroupViewRow>[] = [
  {
    key: "metric",
    label: "",
    render: ({ metric }) => <span className="font-semibold">{metric}</span>,
  },
  { key: "roofing", label: "Roofing", align: "right" },
  { key: "scaffolding", label: "Scaffolding", align: "right" },
  { key: "combined", label: "Combined", align: "right" },
  {
    key: "intercompany",
    label: "Intercompany",
    align: "right",
    // A minus sign marks an elimination, which is shown in red
    render: ({ intercompany }) => (
      <span
        className={cn(
          intercompany.startsWith("−") && STATUS_TEXT_CLASSES.danger,
        )}
      >
        {intercompany}
      </span>
    ),
  },
  {
    key: "group",
    label: "Group",
    align: "right",
    render: ({ group, groupTone = "neutral" }) => (
      <span className={cn("font-semibold", STATUS_TEXT_CLASSES[groupTone])}>
        {group}
      </span>
    ),
  },
];

// CMP CMP CMP
const FinancialGroupViewTab = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Group view"
        pageDescription="Combined position of both companies for October 2026 to date."
        pageHeaderRightSection={
          <Badge variant="danger">
            <Lock /> Restricted
          </Badge>
        }
      />

      <Alert>
        <Layers />
        <AlertDescription>{GROUP_VIEW_BANNER}</AlertDescription>
      </Alert>

      <CardGrid columns={4}>
        {GROUP_VIEW_SUMMARY.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </CardGrid>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
        <SectionCard title="From company totals to Group" icon={Layers}>
          <div className="flex flex-col gap-3">
            <AppTable columns={COLUMNS} data={GROUP_VIEW_ROWS} />
            <p className="text-muted-foreground">{GROUP_VIEW_TABLE_NOTE}</p>
          </div>
        </SectionCard>

        <SectionCard title="Revenue by source" icon={ChartColumn}>
          <div className="flex flex-col gap-3">
            <BarChart segments={REVENUE_BY_SOURCE} valueSuffix="k" />
            <p className="text-muted-foreground">
              Faded bar is eliminated in the Group view.
            </p>
          </div>
        </SectionCard>
      </div>
    </PageFlexCol>
  );
};

export default FinancialGroupViewTab;

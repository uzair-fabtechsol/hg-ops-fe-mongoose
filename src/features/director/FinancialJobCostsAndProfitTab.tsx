// IMPORTS
import { ArrowRight, Download, Lock } from "lucide-react";
import { useState } from "react";

import AppFilter from "@/components/common/AppFilter";
import AppTable from "@/components/common/AppTable";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { JOB_COSTS } from "@/dummy-data/director/jobCosts";
import type { JobCostRow } from "@/types/director";
import type { AppTableColumn } from "@/types/ui";
import { formatMoney } from "@/utils/format";

import JobCostDetail from "./JobCostDetail";

// CONSTANTS
const ALL = "all";
const LOSS_MAKING = "loss-making";

// HELPER FUNCTIONS
const getMargin = ({ clientValue, totalCost }: JobCostRow) =>
  ((clientValue - totalCost) / clientValue) * 100;

const getMarginVariant = (margin: number) => {
  if (margin < 0) return "danger";
  if (margin < 25) return "warning";
  return "success";
};

const toItems = (values: string[]) =>
  [...new Set(values)].map((value) => ({
    itemLabel: value,
    itemValue: value,
  }));

const COMPANY_ITEMS = [
  { itemLabel: "Both", itemValue: ALL },
  { itemLabel: "Roofing", itemValue: "roofing" },
  { itemLabel: "Scaffolding", itemValue: "scaffolding" },
];

const CLIENT_ITEMS = [
  { itemLabel: "All clients", itemValue: ALL },
  ...toItems(JOB_COSTS.map(({ client }) => client)),
];

const GANG_ITEMS = [
  { itemLabel: "All", itemValue: ALL },
  ...toItems(JOB_COSTS.map(({ gang }) => gang)),
];

const MARGIN_ITEMS = [
  { itemLabel: "All", itemValue: ALL },
  { itemLabel: "Loss-making only", itemValue: LOSS_MAKING },
];

const COLUMNS: AppTableColumn<JobCostRow>[] = [
  {
    key: "job",
    label: "Job",
    render: ({ job, tag, detail }) => (
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="font-semibold">{job}</span>
          {tag && <Badge variant="secondary">{tag}</Badge>}
        </div>
        <span className="text-muted-foreground">{detail}</span>
      </div>
    ),
  },
  {
    key: "client",
    label: "Client / contract",
    render: ({ client, contract }) => (
      <div className="flex flex-col">
        <span>{client}</span>
        {contract && <span className="text-muted-foreground">{contract}</span>}
      </div>
    ),
  },
  { key: "gang", label: "Gang" },
  {
    key: "clientValue",
    label: "Client value",
    align: "right",
    render: ({ clientValue }) => formatMoney(clientValue),
  },
  {
    key: "totalCost",
    label: "Total cost",
    align: "right",
    render: ({ totalCost }) => formatMoney(totalCost),
  },
  {
    key: "margin",
    label: "Margin",
    align: "right",
    render: (row) => {
      const margin = getMargin(row);

      return (
        <Badge variant={getMarginVariant(margin)}>{margin.toFixed(1)}%</Badge>
      );
    },
  },
  {
    key: "open",
    label: "",
    // The click reaches the row, and the button also makes it keyboard friendly
    render: ({ job }) => (
      <Button variant="ghost" size="icon" aria-label={`Open ${job}`}>
        <ArrowRight />
      </Button>
    ),
  },
];

// CMP CMP CMP
const FinancialJobCostsAndProfitTab = () => {
  // VARS
  const [company, setCompany] = useState<string>(ALL);
  const [client, setClient] = useState<string>(ALL);
  const [gang, setGang] = useState<string>(ALL);
  const [margin, setMargin] = useState<string>(ALL);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const rows = JOB_COSTS.filter(
    (row) =>
      (company === ALL || row.company === company) &&
      (client === ALL || row.client === client) &&
      (gang === ALL || row.gang === gang) &&
      (margin === ALL || getMargin(row) < 0),
  );

  // FUNCTIONS

  // JSX JSX JSX
  if (isDetailOpen) {
    return <JobCostDetail onBack={() => setIsDetailOpen(false)} />;
  }

  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Job cost & profitability"
        pageDescription="Click a job for the labour and materials breakdown."
        pageHeaderRightSection={
          <div className="flex items-center gap-3">
            <Badge variant="danger">
              <Lock /> Restricted
            </Badge>
            {/* TODO: export the filtered rows as CSV */}
            <Button variant="outline" leftIcon={<Download />}>
              Export
            </Button>
          </div>
        }
      />

      <div className="flex flex-col gap-4">
        {/* DIVIDER Filter ------------------------- */}
        <div className="flex flex-wrap gap-4">
          <AppFilter
            label="Company"
            items={COMPANY_ITEMS}
            value={company}
            onChange={setCompany}
          />
          <AppFilter
            label="Client"
            items={CLIENT_ITEMS}
            value={client}
            onChange={setClient}
          />
          <AppFilter
            label="Gang"
            items={GANG_ITEMS}
            value={gang}
            onChange={setGang}
          />
          <AppFilter
            label="Margin"
            items={MARGIN_ITEMS}
            value={margin}
            onChange={setMargin}
          />
        </div>

        {/* DIVIDER Table ------------------------- */}
        <Card className="rounded-lg">
          <CardContent>
            <AppTable
              columns={COLUMNS}
              data={rows}
              onRowClick={() => setIsDetailOpen(true)}
            />
          </CardContent>
        </Card>

        <p className="text-muted-foreground">
          Margin = (client value − total cost) / client value.
        </p>
      </div>
    </PageFlexCol>
  );
};

export default FinancialJobCostsAndProfitTab;

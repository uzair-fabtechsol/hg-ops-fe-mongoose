// IMPORTS
import { ChartColumn, Download, Lock } from "lucide-react";
import { useState } from "react";

import AppFilter from "@/components/common/AppFilter";
import AppTable from "@/components/common/AppTable";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CLIENT_REPORTS } from "@/dummy-data/director/clientReports";
import type { ClientReportRow } from "@/types/director";
import type { AppTableColumn } from "@/types/ui";
import { formatMoney } from "@/utils/format";

// CONSTANTS
const ALL = "all";

const COMPANY_ITEMS = [
  { itemLabel: "Both companies", itemValue: ALL },
  { itemLabel: "Roofing", itemValue: "roofing" },
  { itemLabel: "Scaffolding", itemValue: "scaffolding" },
];

const CLIENT_ITEMS = [
  { itemLabel: "All clients", itemValue: ALL },
  ...CLIENT_REPORTS.map(({ client }) => ({
    itemLabel: client,
    itemValue: client,
  })),
];

const CONTRACT_ITEMS = [
  { itemLabel: "All contracts", itemValue: ALL },
  { itemLabel: "LBS-2026", itemValue: "LBS-2026" },
];

const GANG_ITEMS = [
  { itemLabel: "All gangs", itemValue: ALL },
  ...["R1", "R2", "R3", "R4", "R5", "R6", "S1", "S2"].map((gang) => ({
    itemLabel: gang,
    itemValue: gang,
  })),
];

const DATE_ITEMS = [
  { itemLabel: "October 2026", itemValue: "october-2026" },
  { itemLabel: "Last 7 days", itemValue: "last-7-days" },
  { itemLabel: "September 2026", itemValue: "september-2026" },
];

const JOB_TYPE_ITEMS = [
  { itemLabel: "All types", itemValue: ALL },
  { itemLabel: "Connect", itemValue: "connect" },
  { itemLabel: "Private", itemValue: "private" },
  { itemLabel: "Standalone scaffold", itemValue: "standalone-scaffold" },
];

// HELPER FUNCTIONS
const getProfit = ({ clientValue, cost }: ClientReportRow) =>
  clientValue - cost;

const getMargin = (row: ClientReportRow) =>
  (getProfit(row) / row.clientValue) * 100;

const COLUMNS: AppTableColumn<ClientReportRow>[] = [
  {
    key: "client",
    label: "Client",
    render: ({ client }) => <span className="font-semibold">{client}</span>,
  },
  {
    key: "company",
    label: "Company",
    render: ({ company }) => (
      <Badge variant={company === "roofing" ? "default" : "secondary"}>
        {company.toUpperCase()}
      </Badge>
    ),
  },
  { key: "jobs", label: "Jobs", align: "right" },
  {
    key: "clientValue",
    label: "Client value",
    align: "right",
    render: ({ clientValue }) => formatMoney(clientValue),
  },
  {
    key: "cost",
    label: "Cost",
    align: "right",
    render: ({ cost }) => formatMoney(cost),
  },
  {
    key: "profit",
    label: "Profit",
    align: "right",
    render: (row) => formatMoney(getProfit(row)),
  },
  {
    key: "margin",
    label: "Margin",
    render: (row) => {
      const margin = getMargin(row);

      return (
        <div className="flex w-44 flex-col gap-1">
          <Progress value={margin} />
          <span className="text-muted-foreground">{margin.toFixed(1)}%</span>
        </div>
      );
    },
  },
];

// CMP CMP CMP
const FinancialReportsTab = () => {
  // VARS
  const [company, setCompany] = useState<string>(ALL);
  const [client, setClient] = useState<string>(ALL);
  const [contract, setContract] = useState<string>(ALL);
  const [gang, setGang] = useState<string>(ALL);
  const [date, setDate] = useState(DATE_ITEMS[0].itemValue);
  const [jobType, setJobType] = useState<string>(ALL);

  // NOTE: the sample data is grouped by client only, so only the company and
  // client filters can narrow it. The others need the real report data.
  const rows = CLIENT_REPORTS.filter(
    (row) =>
      (company === ALL || row.company === company) &&
      (client === ALL || row.client === client),
  );

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Reports"
        pageDescription="Filter by company, client, contract, gang, date and job type."
        pageHeaderRightSection={
          <div className="flex items-center gap-3">
            <Badge variant="danger">
              <Lock /> Restricted
            </Badge>
            {/* TODO: export the filtered rows as CSV */}
            <Button leftIcon={<Download />}>Export CSV</Button>
          </div>
        }
      />

      <div className="flex flex-col gap-4">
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
            label="Contract"
            items={CONTRACT_ITEMS}
            value={contract}
            onChange={setContract}
          />
          <AppFilter
            label="Gang"
            items={GANG_ITEMS}
            value={gang}
            onChange={setGang}
          />
          <AppFilter
            label="Date"
            items={DATE_ITEMS}
            value={date}
            onChange={setDate}
          />
          <AppFilter
            label="Job type"
            items={JOB_TYPE_ITEMS}
            value={jobType}
            onChange={setJobType}
          />
        </div>

        <SectionCard
          title="Value, cost and margin by client"
          icon={ChartColumn}
        >
          <div className="flex flex-col gap-3">
            <AppTable columns={COLUMNS} data={rows} />
            <p className="text-muted-foreground">
              External scaffolding is reported apart from intercompany billing
              to Houston Group.
            </p>
          </div>
        </SectionCard>
      </div>
    </PageFlexCol>
  );
};

export default FinancialReportsTab;

// IMPORTS
import {
  CalendarCheck,
  Flag,
  Package,
  PoundSterling,
  Truck,
} from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import type { AppTableColumn, StatCardItem, StatusTone } from "@/types/ui";
import { formatMoney } from "@/utils/format";

import StockCheck from "./StockCheck";

// TYPES
type VanFilter = "all" | "R1" | "R2" | "R3" | "R4" | "R5" | "R6";

type StockLine = {
  van: string;
  driver: string;
  item: string;
  onVan: number;
  minimum: number;
  value: number;
  status: "OK" | "Low";
};

// CONSTANTS
const VAN_OPTIONS: { value: VanFilter; label: string }[] = [
  { value: "all", label: "All vans" },
  { value: "R1", label: "R1" },
  { value: "R2", label: "R2" },
  { value: "R3", label: "R3" },
  { value: "R4", label: "R4" },
  { value: "R5", label: "R5" },
  { value: "R6", label: "R6" },
];

const STOCK: StockLine[] = [
  {
    van: "R1",
    driver: "S. Khan",
    item: "Breathable membrane, 50 m roll",
    onVan: 4,
    minimum: 2,
    value: 288,
    status: "OK",
  },
  {
    van: "R1",
    driver: "S. Khan",
    item: "Roofing battens 50x25, bundle",
    onVan: 1,
    minimum: 3,
    value: 42,
    status: "Low",
  },
  {
    van: "R2",
    driver: "J. Patel",
    item: "Natural slate 500x250, pack",
    onVan: 6,
    minimum: 4,
    value: 1140,
    status: "OK",
  },
  {
    van: "R2",
    driver: "J. Patel",
    item: "Lead flashing code 4, roll",
    onVan: 2,
    minimum: 2,
    value: 310,
    status: "OK",
  },
  {
    van: "R3",
    driver: "D. Shaw",
    item: "Clout nails 30mm, box",
    onVan: 3,
    minimum: 5,
    value: 27,
    status: "Low",
  },
  {
    van: "R4",
    driver: "P. Ward",
    item: "Ridge tiles, each",
    onVan: 24,
    minimum: 12,
    value: 336,
    status: "OK",
  },
  {
    van: "R5",
    driver: "C. Hall",
    item: "Roofing sealant, tube",
    onVan: 8,
    minimum: 10,
    value: 56,
    status: "Low",
  },
  {
    van: "R6",
    driver: "K. Reid",
    item: "Breathable membrane, 50 m roll",
    onVan: 3,
    minimum: 2,
    value: 216,
    status: "OK",
  },
];

const STATUS_TONE: Record<StockLine["status"], StatusTone> = {
  OK: "success",
  Low: "danger",
};

const COLUMNS: AppTableColumn<StockLine>[] = [
  {
    key: "van",
    label: "Van",
    render: ({ van, driver }) => (
      <span>
        <b>{van}</b> · {driver}
      </span>
    ),
  },
  { key: "item", label: "Item" },
  { key: "onVan", label: "On van", align: "right" },
  { key: "minimum", label: "Minimum", align: "right" },
  {
    key: "value",
    label: "Value",
    align: "right",
    render: ({ value }) => formatMoney(value),
  },
  {
    key: "status",
    label: "Status",
    render: ({ status }) => (
      <StatusBadge label={status} tone={STATUS_TONE[status]} />
    ),
  },
];

const TOTAL_VALUE = STOCK.reduce((sum, { value }) => sum + value, 0);
const LOW_COUNT = STOCK.filter(({ status }) => status === "Low").length;

// CMP CMP CMP
const VanStockTab = () => {
  // VARS
  const [vanFilter, setVanFilter] = useState<VanFilter>("all");
  const [isChecking, setIsChecking] = useState(false);

  const filtered =
    vanFilter === "all" ? STOCK : STOCK.filter(({ van }) => van === vanFilter);

  const summary: StatCardItem[] = [
    {
      label: "Vans",
      value: 6,
      icon: Truck,
      description: "one per roofing gang",
    },
    {
      label: "Stock value",
      value: formatMoney(TOTAL_VALUE),
      icon: PoundSterling,
      description: "at cost",
    },
    {
      label: "Last check",
      value: "1 Oct",
      icon: CalendarCheck,
      description: "next due 1 Nov",
    },
    {
      label: "Low stock",
      value: LOW_COUNT,
      icon: Package,
      description: "lines below minimum",
    },
  ];

  // FUNCTIONS

  // JSX JSX JSX
  if (isChecking) return <StockCheck onBack={() => setIsChecking(false)} />;

  return (
    <div className="flex flex-col gap-4">
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Van stock"
        pageDescription="Stock held in each of the six vans, so the same stock is never charged to two jobs."
        pageHeaderRightSection={
          <Button
            variant="default"
            leftIcon={<CalendarCheck />}
            onClick={() => setIsChecking(true)}
          >
            Monthly stock check
          </Button>
        }
      />

      {/* DIVIDER Owner banner ------------------------- */}
      <div className="flex items-center gap-3 rounded-lg border border-primary-light/30 bg-info-soft px-4 py-3 text-sm">
        <Flag className="size-4 shrink-0 text-info" />
        <span>
          <b>Owner assumed: Roofing Planner.</b> To be confirmed in the
          workshop.
        </span>
      </div>

      {/* DIVIDER Van filter ------------------------- */}
      <div className="overflow-x-auto overflow-y-hidden">
        <SegmentedToggle
          options={VAN_OPTIONS}
          value={vanFilter}
          onChange={setVanFilter}
          ariaLabel="Filter by van"
        />
      </div>

      {/* DIVIDER Summary ------------------------- */}
      <CardGrid columns={4}>
        {summary.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </CardGrid>

      {/* DIVIDER Stock table ------------------------- */}
      <SectionCard title="Stock lines" icon={Package}>
        <div className="flex flex-col gap-3">
          <AppTable columns={COLUMNS} data={filtered} />
          <p className="text-muted-foreground">
            Stock taken from a van for a job is recorded once against that job.
            Supplier invoices for van restocks are allocated to stock, not to a
            job.
          </p>
        </div>
      </SectionCard>

      <p className="text-muted-foreground">
        Sample data for design review only.
      </p>
    </div>
  );
};

export default VanStockTab;

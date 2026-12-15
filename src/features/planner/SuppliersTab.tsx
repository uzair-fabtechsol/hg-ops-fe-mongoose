// IMPORTS
import { Search, Users } from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Input } from "@/components/ui/input";
import type { AppTableColumn, StatusTone } from "@/types/ui";

// TYPES
type Supplier = {
  name: string;
  type: string;
  accountRef: string;
  invoices30Days: number;
  status: "Approved" | "Inactive";
};

// CONSTANTS
const SUPPLIERS: Supplier[] = [
  {
    name: "Leeds Roof Supplies",
    type: "Roofing materials",
    accountRef: "HGR-LRS",
    invoices30Days: 14,
    status: "Approved",
  },
  {
    name: "Pennine Timber Ltd",
    type: "Timber",
    accountRef: "HGR-PTL",
    invoices30Days: 6,
    status: "Approved",
  },
  {
    name: "Yorkshire Fixings",
    type: "Fixings and fasteners",
    accountRef: "HGR-YFX",
    invoices30Days: 4,
    status: "Approved",
  },
  {
    name: "Aire Valley Plant Hire",
    type: "Plant hire",
    accountRef: "HGR-AVP",
    invoices30Days: 3,
    status: "Approved",
  },
  {
    name: "Calder Skip Hire",
    type: "Waste",
    accountRef: "HGR-CSH",
    invoices30Days: 0,
    status: "Inactive",
  },
];

const STATUS_TONE: Record<Supplier["status"], StatusTone> = {
  Approved: "success",
  Inactive: "neutral",
};

const COLUMNS: AppTableColumn<Supplier>[] = [
  { key: "name", label: "Supplier", render: ({ name }) => <b>{name}</b> },
  { key: "type", label: "Type" },
  { key: "accountRef", label: "Account ref" },
  { key: "invoices30Days", label: "Invoices (30 days)", align: "right" },
  {
    key: "status",
    label: "Status",
    render: ({ status }) => (
      <StatusBadge label={status} tone={STATUS_TONE[status]} />
    ),
  },
];

// CMP CMP CMP
const SuppliersTab = () => {
  // VARS
  const [query, setQuery] = useState("");

  const filtered = SUPPLIERS.filter(({ name, type, accountRef }) =>
    [name, type, accountRef].some((v) =>
      v.toLowerCase().includes(query.toLowerCase()),
    ),
  );

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-4">
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Approved suppliers"
        pageDescription="Invoices can only be entered against suppliers on this list."
        pageHeaderRightSection={
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search suppliers"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        }
      />

      {/* DIVIDER Suppliers table ------------------------- */}
      <SectionCard title="Suppliers" icon={Users}>
        <div className="flex flex-col gap-3">
          <AppTable columns={COLUMNS} data={filtered} />
          <p className="text-muted-foreground">
            Adding or removing suppliers is an Admin action. Invoices from a
            supplier not on the list are held until it is added.
          </p>
        </div>
      </SectionCard>

      <p className="text-muted-foreground">
        Sample data for design review only.
      </p>
    </div>
  );
};

export default SuppliersTab;

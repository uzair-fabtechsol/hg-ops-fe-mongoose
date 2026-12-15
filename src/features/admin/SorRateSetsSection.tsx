// IMPORTS
import AppTable from "@/components/common/AppTable";
import StatusBadge from "@/components/common/StatusBadge";
import { SOR_RATE_SETS } from "@/dummy-data/admin/sor";
import type { SorRateSet } from "@/types/admin";
import type { AppTableColumn } from "@/types/ui";

// CONSTANTS
const COLUMNS: AppTableColumn<SorRateSet>[] = [
  {
    key: "name",
    label: "Rate set",
    render: ({ name }) => <span className="font-semibold">{name}</span>,
  },
  { key: "contract", label: "Contract" },
  {
    key: "entries",
    label: "Entries",
    align: "right",
    render: ({ entries }) => entries.toLocaleString("en-GB"),
  },
  { key: "imported", label: "Imported" },
  { key: "importedBy", label: "By" },
  {
    key: "status",
    label: "Status",
    render: () => <StatusBadge label="Active" tone="success" />,
  },
];

// CMP CMP CMP
const SorRateSetsSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return <AppTable columns={COLUMNS} data={SOR_RATE_SETS} />;
};

export default SorRateSetsSection;

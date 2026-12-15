// IMPORTS
import { List } from "lucide-react";
import { useState } from "react";

import AppFilter from "@/components/common/AppFilter";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppTable from "@/components/common/AppTable";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  SOR_ENTRIES,
  SOR_RATE_SET_ITEMS,
  SOR_TOTAL_ENTRIES,
} from "@/dummy-data/admin/sor";
import type { SorEntry, SorEntryValues } from "@/types/admin";
import type { AppTableColumn } from "@/types/ui";
import { formatExactMoney } from "@/utils/format";

import SorEntryDialog from "./SorEntryDialog";

// CONSTANTS
const getColumns = (
  onUpdatePrice: (entry: SorEntry) => void,
): AppTableColumn<SorEntry>[] => [
  {
    key: "code",
    label: "Code",
    render: ({ code }) => <span className="font-semibold">{code}</span>,
  },
  { key: "description", label: "Description" },
  { key: "unit", label: "Unit" },
  {
    key: "rate",
    label: "Rate",
    align: "right",
    render: ({ rate }) =>
      rate === null ? (
        <span className="text-muted-foreground">no rate</span>
      ) : (
        formatExactMoney(rate)
      ),
  },
  { key: "section", label: "Section" },
  {
    key: "actions",
    label: "",
    align: "right",
    render: (entry) => (
      <Button variant="outline" onClick={() => onUpdatePrice(entry)}>
        Update price
      </Button>
    ),
  },
];

// CMP CMP CMP
const SorCatalogueSearchSection = () => {
  // VARS
  const [rateSet, setRateSet] = useState(SOR_RATE_SET_ITEMS[0].itemValue);
  const [search, setSearch] = useState("");
  const [entryToUpdate, setEntryToUpdate] = useState<SorEntry | null>(null);

  const query = search.trim().toLowerCase();
  const rows = SOR_ENTRIES.filter(({ code, description }) =>
    `${code} ${description}`.toLowerCase().includes(query),
  );

  // FUNCTIONS
  // TODO: save the new price through the API once the backend is available
  const handleUpdatePrice = ({ code, effectiveFrom }: SorEntryValues) => {
    toast.add({
      type: "success",
      title: `${code} price change effective ${effectiveFrom}. Audited.`,
    });
  };

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <AppSearchBar
          placeholder="Search code or description, e.g. RF-114 or slate"
          onChange={setSearch}
          className="min-w-56 flex-1"
        />
        <AppFilter
          label="Rate set"
          items={SOR_RATE_SET_ITEMS}
          value={rateSet}
          onChange={setRateSet}
        />
      </div>

      <SectionCard title="Catalogue" icon={List}>
        <AppTable columns={getColumns(setEntryToUpdate)} data={rows} hasPages />
      </SectionCard>

      <p className="text-muted-foreground">
        Showing {rows.length} of {SOR_TOTAL_ENTRIES.toLocaleString("en-GB")}{" "}
        entries (sample rows).
      </p>

      <SorEntryDialog
        key={entryToUpdate?.code ?? "none"}
        open={entryToUpdate !== null}
        entry={entryToUpdate}
        existingEntries={SOR_ENTRIES}
        onClose={() => setEntryToUpdate(null)}
        onSubmit={handleUpdatePrice}
      />
    </div>
  );
};

export default SorCatalogueSearchSection;

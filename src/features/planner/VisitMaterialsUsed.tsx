// IMPORTS
import AppTable from "@/components/common/AppTable";
import type { JobVisitMaterialUsed } from "@/response-types/jobVisitResponseType";
import type { VisitMaterialsUsedProps } from "@/types/planner";
import type { AppTableColumn } from "@/types/ui";
import {
  formatDateTime,
  formatExactMoney,
  formatQuantity,
  penceToPounds,
} from "@/utils/format";
import { getUnitLabel } from "@/utils/material";

// HELPER FUNCTIONS
// null for material that had no price when it was recorded
const getCostInPence = ({ priceInPence, amountUsed }: JobVisitMaterialUsed) =>
  typeof priceInPence === "number"
    ? Math.round(priceInPence * amountUsed)
    : null;

const showPence = (pence: number | null | undefined) =>
  typeof pence === "number" ? formatExactMoney(penceToPounds(pence)) : "—";

// The material recorded on the visit, with what it cost at that time
// CMP
const VisitMaterialsUsed = ({ materialsUsed }: VisitMaterialsUsedProps) => {
  // VARS
  const costs = materialsUsed.map(getCostInPence);
  const totalInPence = costs.reduce<number>(
    (total, cost) => total + (cost ?? 0),
    0,
  );
  const hasUnpriced = costs.includes(null);

  const columns: AppTableColumn<JobVisitMaterialUsed>[] = [
    { key: "title", label: "Material" },
    {
      key: "amountUsed",
      label: "Amount used",
      render: ({ amountUsed, unit }) =>
        `${formatQuantity(amountUsed)} ${getUnitLabel(unit)}`,
    },
    {
      key: "priceInPence",
      label: "Price per unit",
      render: ({ priceInPence }) => showPence(priceInPence),
    },
    {
      key: "cost",
      label: "Cost",
      render: (material) => showPence(getCostInPence(material)),
    },
    {
      key: "recordedByUserDetails",
      label: "Recorded by",
      render: ({ recordedByUserDetails }) =>
        recordedByUserDetails?.fullName ?? "—",
    },
    {
      key: "recordedAt",
      label: "Recorded",
      render: ({ recordedAt }) => formatDateTime(recordedAt),
    },
  ];

  // FUNCTIONS

  // JSX
  if (materialsUsed.length === 0) {
    return (
      <p className="text-muted-foreground">No material has been recorded.</p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <AppTable columns={columns} data={materialsUsed} />
      <p className="text-right font-semibold">
        Total material cost: {showPence(totalInPence)}
        {hasUnpriced && " (material without a price is not included)"}
      </p>
    </div>
  );
};

export default VisitMaterialsUsed;

// IMPORTS
import { ClipboardList, FilePlus2, Package, Users } from "lucide-react";

import CardGrid from "@/components/common/CardGrid";
import StatCard from "@/components/common/StatCard";
import type { VisitCostCardsProps } from "@/types/planner";
import { formatExactMoney, penceToPounds } from "@/utils/format";

// HELPER FUNCTIONS
const showPence = (pence: number | undefined) =>
  pence === undefined ? "—" : formatExactMoney(penceToPounds(pence));

// What the labour and material of the visit cost, and what its SOR lines and variations are worth
// CMP
const VisitCostCards = ({ visit }: VisitCostCardsProps) => {
  // VARS
  const {
    status,
    totalLabourCostInPence,
    totalMaterialCostInPence,
    totalSorValueInPence,
    variationCosts,
  } = visit;
  // NOTE: absent on an older visit, which has none
  const variationValueInPence = (variationCosts ?? []).reduce(
    (total, { priceInPence }) => total + priceInPence,
    0,
  );
  const variationCount = variationCosts?.length ?? 0;
  // NOTE: the server works out the labour cost when the visit is completed
  const isCompleted = status === "completed";

  // FUNCTIONS

  // JSX
  // NOTE: the server sends these totals to a roofing planner only
  if (
    totalMaterialCostInPence === undefined &&
    totalSorValueInPence === undefined
  )
    return null;

  return (
    <CardGrid columns={4}>
      <StatCard
        label="Labour cost"
        value={showPence(isCompleted ? totalLabourCostInPence : undefined)}
        icon={Users}
        description={
          isCompleted
            ? "Time worked at each person's hourly rate"
            : "Worked out when the visit is completed"
        }
      />
      <StatCard
        label="Material cost"
        value={showPence(totalMaterialCostInPence)}
        icon={Package}
        description="Material used, at its price when recorded"
      />
      <StatCard
        label="SOR value"
        value={showPence(totalSorValueInPence)}
        icon={ClipboardList}
        description="What the SOR lines are worth to charge the client"
      />
      <StatCard
        label="Variation value"
        value={showPence(variationValueInPence)}
        icon={FilePlus2}
        description={`For ${variationCount} approved ${variationCount === 1 ? "variation" : "variations"} done in this visit`}
      />
    </CardGrid>
  );
};

export default VisitCostCards;

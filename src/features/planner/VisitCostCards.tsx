// IMPORTS
import { ClipboardList, Package, Users } from "lucide-react";

import CardGrid from "@/components/common/CardGrid";
import StatCard from "@/components/common/StatCard";
import type { VisitCostCardsProps } from "@/types/planner";
import { formatExactMoney, penceToPounds } from "@/utils/format";

// HELPER FUNCTIONS
const showPence = (pence: number | undefined) =>
  pence === undefined ? "—" : formatExactMoney(penceToPounds(pence));

// What the labour and material of the visit cost, and what its SOR lines are worth
// CMP
const VisitCostCards = ({ visit }: VisitCostCardsProps) => {
  // VARS
  const {
    status,
    totalLabourCostInPence,
    totalMaterialCostInPence,
    totalSorValueInPence,
  } = visit;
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
    <CardGrid columns={3}>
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
    </CardGrid>
  );
};

export default VisitCostCards;

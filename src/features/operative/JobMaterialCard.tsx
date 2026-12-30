// IMPORTS
import { Package, PackageCheck } from "lucide-react";

import FormInputField from "@/components/common/FormInputField";
import StatCard from "@/components/common/StatCard";
import type { JobMaterialCardProps } from "@/types/operative";
import type { StatusBadgeItem } from "@/types/ui";
import { formatDate, formatDateTime, formatQuantity } from "@/utils/format";
import { getUnitLabel } from "@/utils/material";

// HELPER FUNCTIONS
// Only a count that needs attention has a badge
const getStockBadges = (quantity: number): StatusBadgeItem[] | undefined => {
  if (quantity < 0) return [{ label: "Below zero", tone: "danger" }];
  if (quantity === 0) return [{ label: "None left", tone: "warning" }];
};

// One material with the field for the amount used. The headline is what the visit used, or what the van holds
// CMP
const JobMaterialCard = ({
  control,
  materialId,
  title,
  unit,
  inVan,
  recorded,
  lastChangedAt,
  isDisabled,
  error,
}: JobMaterialCardProps) => {
  // VARS
  const count = inVan === undefined ? "—" : formatQuantity(inVan);

  // FUNCTIONS

  // JSX
  return (
    <StatCard
      label={title}
      value={recorded ? formatQuantity(recorded.amountUsed) : count}
      icon={recorded ? PackageCheck : Package}
      description={`Unit: ${getUnitLabel(unit)}`}
      badges={
        recorded || inVan === undefined ? undefined : getStockBadges(inVan)
      }
      details={
        recorded
          ? [
              { label: "In the van", value: count },
              {
                label: "Recorded by",
                value: recorded.recordedByUserDetails?.fullName ?? "—",
              },
              {
                label: "Recorded",
                value: formatDateTime(recorded.recordedAt),
              },
            ]
          : [
              {
                label: "Last changed",
                value: lastChangedAt ? formatDate(lastChangedAt) : "—",
              },
            ]
      }
    >
      <FormInputField
        control={control}
        name={`used.${materialId}`}
        label={`How much you used (${getUnitLabel(unit)})`}
        inputMode="decimal"
        defaultValue="0"
        disabled={isDisabled}
        // Typing replaces the amount instead of adding to it
        onFocus={(event) => event.target.select()}
        error={error}
      />
    </StatCard>
  );
};

export default JobMaterialCard;

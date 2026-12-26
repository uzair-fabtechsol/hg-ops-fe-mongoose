// IMPORTS
import KeyValueList from "@/components/common/KeyValueList";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { VAN_CRATE_HOVER_DELAY_MS } from "@/constants/stock";
import { cn } from "@/lib/utils";
import type { VanCrateProps } from "@/types/operative";
import { formatDate, formatDateTime, formatQuantity } from "@/utils/format";
import { getUnitLabel } from "@/utils/material";

// One material in the cargo bay. Resting the pointer on it, or a tap, shows all its details.
// NOTE: the details come with the list row, so nothing more is fetched
// CMP
const VanCrate = ({ vanStock }: VanCrateProps) => {
  // VARS
  const { vanDetails, materialDetails, quantity, createdAt, updatedAt } =
    vanStock;
  const title = materialDetails?.title ?? "—";
  const unit = materialDetails ? getUnitLabel(materialDetails.unit) : "";

  const details = [
    { label: "In van", value: `${formatQuantity(quantity)} ${unit}` },
    { label: "Unit", value: unit || "—" },
    {
      label: "Material status",
      value: materialDetails
        ? materialDetails.status === "active"
          ? "Active"
          : "Inactive"
        : "—",
    },
    {
      label: "Van",
      value: vanDetails
        ? `${vanDetails.name} (${vanDetails.registrationNumber})`
        : "—",
    },
    { label: "First added", value: formatDateTime(createdAt) },
    { label: "Last changed", value: formatDateTime(updatedAt) },
  ];

  // FUNCTIONS

  // JSX
  return (
    <li>
      <Popover>
        <PopoverTrigger
          openOnHover
          delay={VAN_CRATE_HOVER_DELAY_MS}
          className={cn(
            "flex h-full min-h-28 w-full flex-col justify-between gap-2 rounded-lg border-2 border-primary/30 bg-primary/10 p-3 text-left outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
            // The count can be below zero, which needs attention
            quantity < 0 && "border-destructive",
          )}
        >
          <span className="line-clamp-3 font-medium wrap-break-word">
            {title}
          </span>
          <span>
            <b
              className={cn(
                "text-2xl text-primary-light",
                quantity < 0 && "text-destructive",
              )}
            >
              {formatQuantity(quantity)}
            </b>{" "}
            {unit}
          </span>
          <span className="text-xs text-muted-foreground">
            Changed {formatDate(updatedAt)}
          </span>
        </PopoverTrigger>

        <PopoverContent side="top">
          <PopoverTitle className="wrap-break-word">{title}</PopoverTitle>
          <KeyValueList items={details} />
        </PopoverContent>
      </Popover>
    </li>
  );
};

export default VanCrate;

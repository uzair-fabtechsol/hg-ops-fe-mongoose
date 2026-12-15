// IMPORTS
import { CARD_GRID_COLUMN_CLASSES } from "@/constants/ui";
import { cn } from "@/lib/utils";
import type { CardGridProps } from "@/types/ui";

// Responsive grid with a chosen number of columns on large screens
// CMP
const CardGrid = ({ columns, children, className }: CardGridProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4",
        CARD_GRID_COLUMN_CLASSES[columns],
        className,
      )}
    >
      {children}
    </div>
  );
};

export default CardGrid;

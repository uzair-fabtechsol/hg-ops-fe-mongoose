// IMPORTS
import { cn } from "@/lib/utils";
import type { KeyValueListProps } from "@/types/ui";

// Each value in its own box, with a muted label above it
// CMP
const KeyValueBoxes = ({ items }: KeyValueListProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ label, value }) => (
        <div
          key={label}
          className={cn(
            "min-w-0 rounded-sm border bg-muted/40 px-3 py-2",
            // A long text takes the whole row
            String(value).length > 40 && "col-span-full",
          )}
        >
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="font-semibold wrap-break-word">{value}</dd>
        </div>
      ))}
    </dl>
  );
};

export default KeyValueBoxes;

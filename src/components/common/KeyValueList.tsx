// IMPORTS
import { STATUS_TEXT_CLASSES } from "@/constants/ui";
import { cn } from "@/lib/utils";
import type { KeyValueListProps } from "@/types/ui";

// Rows with a muted label on the left and its value on the right
// CMP
const KeyValueList = ({ items }: KeyValueListProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <dl className="flex flex-col gap-1.5">
      {items.map(({ label, value, tone = "neutral" }) => (
        <div key={label} className="flex justify-between gap-2">
          <dt className="text-muted-foreground">{label}</dt>
          <dd
            className={cn(
              "min-w-0 text-right font-semibold wrap-break-word",
              STATUS_TEXT_CLASSES[tone],
            )}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
};

export default KeyValueList;

// IMPORTS
import { useId } from "react";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import type { AppFilterProps } from "@/types/ui";

// A labelled dropdown filter. The screen shows each itemLabel, and the app gets the chosen itemValue, for example to send to an API.
// CMP
const AppFilter = <Value extends string>({
  label,
  items,
  value,
  onChange,
}: AppFilterProps<Value>) => {
  // VARS
  const id = useId();

  // FUNCTIONS

  // JSX
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select
        items={items.map(({ itemLabel, itemValue }) => ({
          label: itemLabel,
          value: itemValue,
        }))}
        value={value}
        onValueChange={(chosen) => chosen !== null && onChange(chosen)}
      >
        {/* White in light mode. Dark mode keeps the select's own background. */}
        <SelectTrigger id={id} className="w-48 bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map(({ itemLabel, itemValue }) => (
            <SelectItem key={itemValue} value={itemValue}>
              {itemLabel}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default AppFilter;

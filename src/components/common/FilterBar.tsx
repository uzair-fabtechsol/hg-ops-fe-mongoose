// IMPORTS
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FilterField } from "@/types/ui";

// TYPES
type FilterBarProps<Key extends string> = {
  idPrefix: string;
  fields: FilterField<Key>[];
  values: Record<Key, string>;
  onChange: (key: Key, value: string) => void;
};

// Row of labelled dropdown filters
// CMP CMP CMP
const FilterBar = <Key extends string>({
  idPrefix,
  fields,
  values,
  onChange,
}: FilterBarProps<Key>) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-wrap gap-4">
      {fields.map(({ key, label, options }) => (
        <div key={key} className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-${key}`}>{label}</Label>
          <Select
            items={options}
            value={values[key]}
            onValueChange={(value) => value && onChange(key, value)}
          >
            {/* White in light mode. Dark mode keeps the select's own background. */}
            <SelectTrigger id={`${idPrefix}-${key}`} className="w-48 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map(({ value, label: optionLabel }) => (
                <SelectItem key={value} value={value}>
                  {optionLabel}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
    </div>
  );
};

export default FilterBar;

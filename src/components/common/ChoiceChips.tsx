// IMPORTS
import { Button } from "@/components/ui/button";

// TYPES
type ChoiceChipsProps<Value extends string> = {
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
};

// Row of chips where exactly one is selected
// CMP CMP CMP
const ChoiceChips = <Value extends string>({
  options,
  value,
  onChange,
}: ChoiceChipsProps<Value>) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(({ value: option, label }) => (
        <Button
          key={option}
          type="button"
          size="sm"
          variant={option === value ? "default" : "outline"}
          aria-pressed={option === value}
          onClick={() => onChange(option)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
};

export default ChoiceChips;

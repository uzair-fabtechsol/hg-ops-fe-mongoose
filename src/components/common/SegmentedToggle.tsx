// IMPORTS
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

// TYPES
type SegmentedToggleProps<Value extends string> = {
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
  // Read by screen readers, because the toggle has no visible title
  ariaLabel: string;
};

// Small group of buttons where exactly one is selected
// CMP CMP CMP
const SegmentedToggle = <Value extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedToggleProps<Value>) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as Value)}>
      <TabsList aria-label={ariaLabel} className="bg-white  rounded-[8px]">
        {options.map(({ value: optionValue, label }) => (
          <TabsTrigger
            key={optionValue}
            value={optionValue}
            className="group-data-[variant=default]/tabs-list:data-active:shadow-none group-data-[variant=default]/tabs-list:data-active:bg-primary group-data-[variant=default]/tabs-list:data-active:text-white dark:group-data-[variant=default]/tabs-list:data-active:bg-primary dark:group-data-[variant=default]/tabs-list:data-active:text-white"
          >
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};

export default SegmentedToggle;

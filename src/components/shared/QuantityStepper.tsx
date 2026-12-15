// IMPORTS
import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// TYPES
type QuantityStepperProps = {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
  // Sets where the stepper sits, for example "justify-end"
  className?: string;
};

// Minus and plus buttons around a quantity, kept between 0 and the maximum
// CMP CMP CMP
const QuantityStepper = ({
  label,
  value,
  max,
  onChange,
  className,
}: QuantityStepperProps) => {
  // VARS

  // FUNCTIONS
  const handleMinus = () => onChange(Math.max(0, value - 1));
  const handlePlus = () => onChange(Math.min(max, value + 1));

  // JSX JSX JSX
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={`Less ${label}`}
        disabled={value === 0}
        onClick={handleMinus}
      >
        <Minus />
      </Button>
      <b className="min-w-9 text-center text-lg">{value}</b>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={`More ${label}`}
        disabled={value >= max}
        onClick={handlePlus}
      >
        <Plus />
      </Button>
    </div>
  );
};

export default QuantityStepper;

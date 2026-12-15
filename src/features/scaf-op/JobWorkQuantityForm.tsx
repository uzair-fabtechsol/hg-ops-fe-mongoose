// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import FormInputField from "@/components/common/FormInputField";
import { Button } from "@/components/ui/button";
import { WORK_QUANTITY_SCHEMA } from "@/constants/scafOpJob";
import type { WorkQuantityValues } from "@/types/scafOp";

// TYPES
type JobWorkQuantityFormProps = {
  // The part of the work the quantity belongs to
  name: string;
  disabled: boolean;
  onAdd: (quantity: number) => void;
};

// CONSTANTS
const DEFAULT_VALUES: WorkQuantityValues = { quantity: "" };

// One quantity of work done, added with its button
// CMP
const JobWorkQuantityForm = ({
  name,
  disabled,
  onAdd,
}: JobWorkQuantityFormProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WorkQuantityValues>({
    resolver: zodResolver(WORK_QUANTITY_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  const handleAdd = ({ quantity }: WorkQuantityValues) => {
    onAdd(Number(quantity));
    reset(DEFAULT_VALUES);
  };

  // JSX
  return (
    <form
      onSubmit={handleSubmit(handleAdd)}
      noValidate
      className="flex items-start gap-3"
    >
      <FormInputField
        control={control}
        name="quantity"
        label={`Quantity of ${name}`}
        isLabelHidden
        type="number"
        min={1}
        inputMode="numeric"
        placeholder="Qty"
        fieldClassName="w-24"
        disabled={disabled}
        error={errors.quantity?.message}
      />
      <Button type="submit" disabled={disabled}>
        Add
      </Button>
    </form>
  );
};

export default JobWorkQuantityForm;

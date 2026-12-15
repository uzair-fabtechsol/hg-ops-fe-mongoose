// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import FormInputField from "@/components/common/FormInputField";
import { BILLING_VALUE_SCHEMA } from "@/constants/weeklyBilling";
import type { BillingValueValues } from "@/types/controller";
import { parseMoney } from "@/utils/format";

// TYPES
type BillingValueFieldProps = {
  scaffold: string;
  value: number;
  // Runs with a valid value when the input loses focus or Enter is pressed
  onSave: (value: number) => void;
};

// The approved value of one billing line, edited inside the table
// CMP
const BillingValueField = ({
  scaffold,
  value,
  onSave,
}: BillingValueFieldProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BillingValueValues>({
    resolver: zodResolver(BILLING_VALUE_SCHEMA),
    defaultValues: { value: String(value) },
  });

  // FUNCTIONS
  const handleSave = handleSubmit((values) => onSave(parseMoney(values.value)));

  // JSX
  return (
    <form onSubmit={handleSave} noValidate>
      <FormInputField
        control={control}
        name="value"
        label={`Approved value for ${scaffold}`}
        isLabelHidden
        inputMode="decimal"
        className="text-right"
        fieldClassName="ml-auto w-32"
        error={errors.value?.message}
        onBlur={() => handleSave()}
      />
    </form>
  );
};

export default BillingValueField;

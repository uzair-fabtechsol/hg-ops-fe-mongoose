// IMPORTS
import { Controller, type FieldValues } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import QuantityStepper from "@/components/shared/QuantityStepper";
import type { FormFieldProps } from "@/types/ui";

// TYPES
// A field of the form that holds a number
type FormStepperFieldProps<Values extends FieldValues, Output> = Omit<
  FormFieldProps<Values, Output>,
  "disabled" | "label"
> & {
  // Also names the minus and plus buttons
  label: string;
  max: number;
  // Sets where the stepper sits, for example "justify-end" in a table
  className?: string;
};

// Minus and plus buttons around a quantity, connected to a react-hook-form field
// CMP
const FormStepperField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  fieldClassName,
  max,
  className,
}: FormStepperFieldProps<Values, Output>) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormFieldLayout
          label={label}
          isLabelHidden={isLabelHidden}
          hint={hint}
          error={error}
          className={fieldClassName}
        >
          <QuantityStepper
            label={label}
            value={(field.value as number | undefined) ?? 0}
            max={max}
            onChange={field.onChange}
            className={className}
          />
        </FormFieldLayout>
      )}
    />
  );
};

export default FormStepperField;

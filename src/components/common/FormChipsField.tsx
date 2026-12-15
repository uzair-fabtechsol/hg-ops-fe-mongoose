// IMPORTS
import { Controller, type FieldValues } from "react-hook-form";

import ChoiceChips from "@/components/common/ChoiceChips";
import FormFieldLayout from "@/components/common/FormFieldLayout";
import type { FormFieldProps } from "@/types/ui";

// TYPES
// A field of the form that holds the chosen value, or an empty string while nothing is chosen
type FormChipsFieldProps<
  Values extends FieldValues,
  Output,
  Value extends string,
> = Omit<FormFieldProps<Values, Output>, "disabled"> & {
  options: { value: Value; label: string }[];
  // Runs after the value changes, for example to fill other fields
  onChange?: (value: Value) => void;
};

// Row of chips where one is chosen, connected to a react-hook-form field
// CMP
const FormChipsField = <
  Values extends FieldValues,
  Output,
  Value extends string,
>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  fieldClassName,
  options,
  onChange,
}: FormChipsFieldProps<Values, Output, Value>) => {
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
          <ChoiceChips
            options={options}
            value={field.value as Value}
            onChange={(value) => {
              field.onChange(value);
              onChange?.(value);
            }}
          />
        </FormFieldLayout>
      )}
    />
  );
};

export default FormChipsField;

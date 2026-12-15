// IMPORTS
import { Controller, type FieldValues } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import type { FormFieldProps } from "@/types/ui";

// TYPES
// A field of the form that holds the chosen value
type FormSegmentedFieldProps<
  Values extends FieldValues,
  Output,
  Value extends string,
> = Omit<FormFieldProps<Values, Output>, "disabled" | "label"> & {
  label: string;
  options: { value: Value; label: string }[];
};

// Small group of buttons where one is chosen, connected to a react-hook-form field
// CMP
const FormSegmentedField = <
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
}: FormSegmentedFieldProps<Values, Output, Value>) => {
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
          <SegmentedToggle
            options={options}
            value={field.value as Value}
            onChange={field.onChange}
            ariaLabel={label}
          />
        </FormFieldLayout>
      )}
    />
  );
};

export default FormSegmentedField;

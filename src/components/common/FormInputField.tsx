// IMPORTS
import { useId } from "react";
import { type FieldValues, Controller } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import { Input } from "@/components/ui/input";
import type { FormInputFieldProps } from "@/types/ui";

// Labelled input connected to a react-hook-form field. Other input props, for example "type", are passed on.
// CMP
const FormInputField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  disabled,
  fieldClassName,
  onChange,
  onBlur,
  ...inputProps
}: FormInputFieldProps<Values, Output>) => {
  // VARS
  const id = useId();

  // FUNCTIONS

  // JSX
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormFieldLayout
          htmlFor={id}
          label={label}
          isLabelHidden={isLabelHidden}
          hint={hint}
          error={error}
          className={fieldClassName}
        >
          <Input
            {...inputProps}
            {...field}
            // Either this field or the whole form can disable it
            disabled={disabled || field.disabled}
            value={(field.value as string | undefined) ?? ""}
            id={id}
            aria-invalid={!!error}
            onChange={(event) => {
              field.onChange(event);
              onChange?.(event.target.value);
            }}
            onBlur={() => {
              field.onBlur();
              onBlur?.();
            }}
          />
        </FormFieldLayout>
      )}
    />
  );
};

export default FormInputField;

// IMPORTS
import { useId } from "react";
import {
  type FieldValues,
  type Path,
  type PathValue,
  Controller,
} from "react-hook-form";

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
  defaultValue,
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
      // NOTE: undefined leaves the form's own default value in place
      defaultValue={defaultValue as PathValue<Values, Path<Values>>}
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

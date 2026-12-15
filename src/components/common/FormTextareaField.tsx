// IMPORTS
import { useId } from "react";
import { type FieldValues, Controller } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import { Textarea } from "@/components/ui/textarea";
import type { FormTextareaFieldProps } from "@/types/ui";

// Labelled text area connected to a react-hook-form field. Other textarea props are passed on.
// CMP
const FormTextareaField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  disabled,
  fieldClassName,
  ...textareaProps
}: FormTextareaFieldProps<Values, Output>) => {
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
          <Textarea
            {...textareaProps}
            {...field}
            // Either this field or the whole form can disable it
            disabled={disabled || field.disabled}
            value={(field.value as string | undefined) ?? ""}
            id={id}
            aria-invalid={!!error}
          />
        </FormFieldLayout>
      )}
    />
  );
};

export default FormTextareaField;

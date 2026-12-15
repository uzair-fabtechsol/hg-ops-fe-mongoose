// IMPORTS
import { useId } from "react";
import { Controller, type FieldValues } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import { Input } from "@/components/ui/input";
import type { FormFieldProps } from "@/types/ui";

// TYPES
// A field of the form that holds the chosen files, or the name of the file when storesName is set
type FormFileFieldProps<Values extends FieldValues, Output> = FormFieldProps<
  Values,
  Output
> & {
  // The file types offered, for example ".csv,.xlsx"
  accept?: string;
  storesName?: boolean;
};

// Labelled file chooser connected to a react-hook-form field
// CMP
const FormFileField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  disabled,
  fieldClassName,
  accept,
  storesName = false,
}: FormFileFieldProps<Values, Output>) => {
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
          {/* NOTE: a file input cannot be given a value, so it only reports what was chosen */}
          <Input
            id={id}
            ref={field.ref}
            type="file"
            accept={accept}
            disabled={disabled || field.disabled}
            aria-invalid={!!error}
            onBlur={field.onBlur}
            onChange={(event) => {
              const { files } = event.target;

              field.onChange(storesName ? (files?.[0]?.name ?? "") : files);
            }}
          />
        </FormFieldLayout>
      )}
    />
  );
};

export default FormFileField;

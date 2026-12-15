// IMPORTS
import { Controller, type FieldValues } from "react-hook-form";

import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError } from "@/components/ui/field";
import type { FormFieldProps } from "@/types/ui";

// TYPES
// A field of the form that holds true or false. The hint is shown under the label.
type FormCheckboxFieldProps<Values extends FieldValues, Output> = Omit<
  FormFieldProps<Values, Output>,
  "isLabelHidden"
>;

// One checkbox with its label, connected to a react-hook-form field
// CMP
const FormCheckboxField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  error,
  hint,
  disabled,
  fieldClassName,
}: FormCheckboxFieldProps<Values, Output>) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field data-invalid={!!error} className={fieldClassName}>
          <label className="flex items-start gap-3">
            <Checkbox
              ref={field.ref}
              checked={Boolean(field.value)}
              onCheckedChange={field.onChange}
              disabled={disabled || field.disabled}
              aria-invalid={!!error}
              className="mt-0.5"
            />
            <span className="flex flex-col">
              <span className="font-semibold">{label}</span>
              {hint && <span className="text-muted-foreground">{hint}</span>}
            </span>
          </label>
          <FieldError>{error}</FieldError>
        </Field>
      )}
    />
  );
};

export default FormCheckboxField;

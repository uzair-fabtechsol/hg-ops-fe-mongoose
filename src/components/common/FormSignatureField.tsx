// IMPORTS
import { Controller, type FieldValues } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import SignaturePad from "@/components/common/SignaturePad";
import type { FormFieldProps } from "@/types/ui";

// TYPES
// A field of the form that holds whether the pad was signed
type FormSignatureFieldProps<
  Values extends FieldValues,
  Output,
> = FormFieldProps<Values, Output>;

// Signature pad connected to a react-hook-form field
// CMP
const FormSignatureField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  disabled,
  fieldClassName,
}: FormSignatureFieldProps<Values, Output>) => {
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
          <SignaturePad
            onSignedChange={field.onChange}
            disabled={disabled || field.disabled}
          />
        </FormFieldLayout>
      )}
    />
  );
};

export default FormSignatureField;

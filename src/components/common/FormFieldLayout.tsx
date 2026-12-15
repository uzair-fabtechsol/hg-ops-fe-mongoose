// IMPORTS
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@/components/ui/field";
import { cn } from "@/lib/utils";
import type { FormFieldLayoutProps } from "@/types/ui";

// The label, hint and error around one form control. Every form field component is built on it.
// CMP
const FormFieldLayout = ({
  htmlFor,
  label,
  isLabelHidden = false,
  hint,
  error,
  className,
  children,
}: FormFieldLayoutProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <Field data-invalid={!!error} className={className}>
      <FieldLabel htmlFor={htmlFor} className={cn(isLabelHidden && "sr-only")}>
        {label}
      </FieldLabel>
      {children}
      {hint && <FieldDescription>{hint}</FieldDescription>}
      <FieldError>{error}</FieldError>
    </Field>
  );
};

export default FormFieldLayout;

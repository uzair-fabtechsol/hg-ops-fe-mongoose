// IMPORTS
import { useId } from "react";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import { Input } from "@/components/ui/input";
import type { ReadOnlyFieldProps } from "@/types/ui";

// A value shown in a form that cannot be edited. It is not part of the form's values.
// CMP
const ReadOnlyField = ({
  label,
  value,
  placeholder,
  hint,
  disabled,
  fieldClassName,
}: ReadOnlyFieldProps) => {
  // VARS
  const id = useId();

  // FUNCTIONS

  // JSX
  return (
    <FormFieldLayout
      htmlFor={id}
      label={label}
      hint={hint}
      className={fieldClassName}
    >
      <Input
        id={id}
        readOnly
        value={value}
        placeholder={placeholder}
        disabled={disabled}
      />
    </FormFieldLayout>
  );
};

export default ReadOnlyField;

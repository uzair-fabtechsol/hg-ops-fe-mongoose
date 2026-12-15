// IMPORTS
import { useId } from "react";
import { type FieldValues, Controller } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { FormSelectFieldProps } from "@/types/ui";

// Labelled dropdown connected to a react-hook-form field
// CMP
const FormSelectField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  options,
  error,
  hint,
  disabled,
  fieldClassName,
  placeholder,
  onChange,
  triggerClassName,
}: FormSelectFieldProps<Values, Output>) => {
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
          <Select
            items={options}
            value={field.value as string}
            disabled={disabled || field.disabled}
            onValueChange={(value) => {
              if (value === null) return;

              field.onChange(value);
              onChange?.(value);
            }}
          >
            <SelectTrigger
              id={id}
              ref={field.ref}
              aria-invalid={!!error}
              className={cn("w-full", triggerClassName)}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map(({ value, label: optionLabel }) => (
                <SelectItem key={value} value={value}>
                  {optionLabel}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormFieldLayout>
      )}
    />
  );
};

export default FormSelectField;

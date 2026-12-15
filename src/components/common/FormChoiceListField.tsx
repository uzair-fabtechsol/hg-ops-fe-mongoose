// IMPORTS
import type { LucideIcon } from "lucide-react";
import { Controller, type FieldValues } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import { Button } from "@/components/ui/button";
import type { FormFieldProps } from "@/types/ui";

// TYPES
type Option = {
  value: string;
  label: string;
  // Shown at the end of the row
  icon?: LucideIcon;
};

// A field of the form that holds the chosen value, or an empty string while nothing is chosen
type FormChoiceListFieldProps<Values extends FieldValues, Output> = Omit<
  FormFieldProps<Values, Output>,
  "disabled"
> & {
  options: Option[];
};

// List of full-width buttons where one is chosen, connected to a react-hook-form field
// CMP
const FormChoiceListField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  fieldClassName,
  options,
}: FormChoiceListFieldProps<Values, Output>) => {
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
          <div className="flex flex-col gap-2">
            {options.map(({ value, label: optionLabel, icon: Icon }) => (
              <Button
                key={value}
                type="button"
                variant={field.value === value ? "default" : "outline"}
                aria-pressed={field.value === value}
                className="justify-between"
                onClick={() => field.onChange(value)}
              >
                {optionLabel}
                {Icon && <Icon />}
              </Button>
            ))}
          </div>
        </FormFieldLayout>
      )}
    />
  );
};

export default FormChoiceListField;

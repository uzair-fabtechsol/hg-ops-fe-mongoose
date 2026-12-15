// IMPORTS
import type { ReactNode } from "react";
import { Controller, type FieldValues } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { FormFieldProps } from "@/types/ui";

// TYPES
type Option = {
  value: string;
  label: ReactNode;
  // Second line under the label
  description?: ReactNode;
};

// A field of the form that holds the list of ticked values
type FormCheckboxGroupFieldProps<
  Values extends FieldValues,
  Output,
> = FormFieldProps<Values, Output> & {
  options: Option[];
  // Draws a border around every option
  isBoxed?: boolean;
  // Sets how the options are laid out, for example in two columns
  optionsClassName?: string;
};

// A group of checkboxes connected to a react-hook-form field
// CMP
const FormCheckboxGroupField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  disabled,
  fieldClassName,
  options,
  isBoxed = false,
  optionsClassName,
}: FormCheckboxGroupFieldProps<Values, Output>) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => {
        const selected = (field.value as string[] | undefined) ?? [];

        return (
          <FormFieldLayout
            label={label}
            isLabelHidden={isLabelHidden}
            hint={hint}
            error={error}
            className={fieldClassName}
          >
            <div className={cn("flex flex-col gap-3", optionsClassName)}>
              {options.map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    "flex gap-3",
                    isBoxed
                      ? "items-center rounded-lg border p-3"
                      : "items-start",
                  )}
                >
                  <Checkbox
                    checked={selected.includes(option.value)}
                    disabled={disabled || field.disabled}
                    onCheckedChange={(isChecked) =>
                      field.onChange(
                        isChecked
                          ? [...selected, option.value]
                          : selected.filter((value) => value !== option.value),
                      )
                    }
                    className={cn(!isBoxed && "mt-0.5")}
                  />
                  <span className="flex flex-col">
                    <span className={cn(option.description && "font-semibold")}>
                      {option.label}
                    </span>
                    {option.description && (
                      <span className="text-muted-foreground">
                        {option.description}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          </FormFieldLayout>
        );
      }}
    />
  );
};

export default FormCheckboxGroupField;

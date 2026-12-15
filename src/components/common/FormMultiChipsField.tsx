// IMPORTS
import { Controller, type FieldValues } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import { Button } from "@/components/ui/button";
import type { FormFieldProps } from "@/types/ui";

// TYPES
// A field of the form that holds the list of chosen values
type FormMultiChipsFieldProps<Values extends FieldValues, Output> = Omit<
  FormFieldProps<Values, Output>,
  "disabled"
> & {
  options: string[];
};

// Row of chips where any number can be chosen, connected to a react-hook-form field
// CMP
const FormMultiChipsField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  fieldClassName,
  options,
}: FormMultiChipsFieldProps<Values, Output>) => {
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
            <div className="flex flex-wrap gap-2">
              {options.map((option) => {
                const isChosen = selected.includes(option);

                return (
                  <Button
                    key={option}
                    type="button"
                    size="sm"
                    variant={isChosen ? "default" : "outline"}
                    aria-pressed={isChosen}
                    onClick={() =>
                      field.onChange(
                        isChosen
                          ? selected.filter((value) => value !== option)
                          : [...selected, option],
                      )
                    }
                  >
                    {option}
                  </Button>
                );
              })}
            </div>
          </FormFieldLayout>
        );
      }}
    />
  );
};

export default FormMultiChipsField;

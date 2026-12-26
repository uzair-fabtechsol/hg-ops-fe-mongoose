// IMPORTS
import { type FieldValues, Controller } from "react-hook-form";

import ServerSearchSelect from "@/components/common/ServerSearchSelect";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import type { FormSearchSelectOption, FormSearchSelectProps } from "@/types/ui";

// HELPER FUNCTIONS
const toItem = ({ value, label }: FormSearchSelectOption) => ({
  itemLabel: label,
  itemValue: value,
});

// Labelled dropdown with a search box and pages, connected to a react-hook-form field
// NOTE: the server searches and pages. The component that uses this fetches the options.
// CMP
const FormSearchSelect = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  error,
  options,
  initialOptions,
  pinnedOption,
  isMultiple,
  onChange,
  action,
  ...dropdownProps
}: FormSearchSelectProps<Values, Output>) => {
  // VARS
  const id = `search-select-${name}`;
  const items = options.map(toItem);

  // FUNCTIONS

  // JSX
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field data-invalid={!!error}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <div className="flex items-start gap-2">
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <ServerSearchSelect
                {...dropdownProps}
                {...(isMultiple
                  ? {
                      isMultiple,
                      value: field.value as string[],
                      onChange: field.onChange,
                    }
                  : {
                      value: field.value as string,
                      onChange: (value: string) => {
                        field.onChange(value);
                        onChange?.(value);
                      },
                    })}
                id={id}
                items={items}
                initialItems={initialOptions?.map(toItem)}
                pinnedItem={pinnedOption && toItem(pinnedOption)}
                isInvalid={!!error}
                disabled={field.disabled}
                triggerRef={field.ref}
                triggerClassName="bg-transparent"
              />
            </div>
            {action}
          </div>
          <FieldError>{error}</FieldError>
        </Field>
      )}
    />
  );
};

export default FormSearchSelect;

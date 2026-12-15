// IMPORTS
import { X } from "lucide-react";
import { type FieldValues, Controller } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import FormFieldLayout from "@/components/common/FormFieldLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { FormCardOption, FormCardSelectFieldProps } from "@/types/ui";

// Cards to choose one value, or several with isMultiple, with pages, connected to a react-hook-form field
// NOTE: the server pages. The component that uses this fetches the options.
// CMP
const FormCardSelectField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  error,
  hint,
  disabled,
  options,
  selectedOptions,
  isMultiple = false,
  maxSelected,
  onSelect,
  page,
  pageCount,
  onPageChange,
  isLoading,
  isStale,
  emptyText,
}: FormCardSelectFieldProps<Values, Output>) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => {
        const value = field.value as string | string[];
        const selected = Array.isArray(value) ? value : value ? [value] : [];
        const isFull =
          isMultiple &&
          maxSelected !== undefined &&
          selected.length >= maxSelected;

        const remove = (removed: string) =>
          field.onChange(
            isMultiple ? selected.filter((item) => item !== removed) : "",
          );

        const choose = (option: FormCardOption) => {
          field.onChange(
            isMultiple ? [...selected, option.value] : option.value,
          );
          onSelect?.(option);
        };

        return (
          <FormFieldLayout label={label} hint={hint} error={error}>
            {selectedOptions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedOptions.map((option) => (
                  <AppButton
                    key={option.value}
                    type="button"
                    variant="secondary"
                    size="sm"
                    aria-label={`Remove ${option.label}`}
                    disabled={disabled}
                    onClick={() => remove(option.value)}
                    rightIcon={<AppIcon icon={X} inheritColor />}
                  >
                    {option.label}
                  </AppButton>
                ))}
              </div>
            )}

            {isLoading ? (
              <AppLoader />
            ) : options.length === 0 ? (
              <p className="text-muted-foreground">{emptyText}</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 p-0.5 sm:grid-cols-2 lg:grid-cols-3">
                {options.map((option) => {
                  const isSelected = selected.includes(option.value);

                  return (
                    <Card
                      key={option.value}
                      size="sm"
                      className={cn(
                        "rounded-sm",
                        isSelected && "ring-2 ring-primary",
                      )}
                    >
                      <CardHeader>
                        <CardTitle>{option.label}</CardTitle>
                        <CardDescription>{option.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <AppButton
                          type="button"
                          variant={isSelected ? "default" : "outline"}
                          size="sm"
                          fullWidth
                          aria-pressed={isSelected}
                          disabled={
                            disabled || isStale || (!isSelected && isFull)
                          }
                          onClick={() =>
                            isSelected ? remove(option.value) : choose(option)
                          }
                        >
                          {isSelected ? "Selected" : "Select"}
                        </AppButton>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}

            {(pageCount > 1 || page > 1) && (
              <AppPagination
                page={page}
                pageCount={pageCount}
                onPageChange={onPageChange}
                isDisabled={isStale}
              />
            )}
          </FormFieldLayout>
        );
      }}
    />
  );
};

export default FormCardSelectField;

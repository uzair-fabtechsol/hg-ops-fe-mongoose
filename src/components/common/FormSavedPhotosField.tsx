// IMPORTS
import { X } from "lucide-react";
import { Controller, type FieldValues } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import FormFieldLayout from "@/components/common/FormFieldLayout";
import type { FormSavedPhotosFieldProps } from "@/types/ui";

// Photos that are already saved, shown as thumbnails that open in a new tab, each with a button to remove it. Connected to a react-hook-form field that holds their URLs. Shows nothing when there are none.
// CMP
const FormSavedPhotosField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  fieldClassName,
}: FormSavedPhotosFieldProps<Values, Output>) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => {
        const photos = (field.value as string[] | undefined) ?? [];

        if (photos.length === 0) return <></>;

        const handleRemove = (index: number) =>
          field.onChange(
            photos.filter((_, photoIndex) => photoIndex !== index),
          );

        return (
          <FormFieldLayout
            label={label}
            isLabelHidden={isLabelHidden}
            hint={hint}
            error={error}
            className={fieldClassName}
          >
            <div className="flex flex-wrap gap-2">
              {photos.map((photo, index) => (
                <div key={photo} className="relative">
                  <a href={photo} target="_blank" rel="noopener noreferrer">
                    <img
                      src={photo}
                      alt={`Saved photo ${index + 1}`}
                      className="size-20 rounded-md object-cover"
                    />
                  </a>
                  <AppButton
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Remove saved photo ${index + 1}`}
                    className="absolute top-1 right-1"
                    onClick={() => handleRemove(index)}
                  >
                    <AppIcon icon={X} inheritColor />
                  </AppButton>
                </div>
              ))}
            </div>
          </FormFieldLayout>
        );
      }}
    />
  );
};

export default FormSavedPhotosField;

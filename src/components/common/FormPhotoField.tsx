// IMPORTS
import { Camera } from "lucide-react";
import { useRef, type ChangeEvent } from "react";
import { Controller, type FieldValues } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import { Button } from "@/components/ui/button";
import type { FormFieldProps, PhotoPreview } from "@/types/ui";

// TYPES
// A field of the form that holds the chosen photos with a preview of each
type FormPhotoFieldProps<Values extends FieldValues, Output> = Omit<
  FormFieldProps<Values, Output>,
  "disabled" | "label"
> & {
  label: string;
  // Shown when there is no photo yet
  emptyText: string;
  buttonLabel: string;
  // Keeps every photo and lets several be chosen at once. Without it a new photo replaces the old one.
  isMultiple?: boolean;
};

// HELPER FUNCTIONS
const toPhotos = (files: File[]): PhotoPreview[] =>
  files.map((file) => ({
    id: crypto.randomUUID(),
    url: URL.createObjectURL(file),
  }));

// The photos taken so far and a button to take another one, connected to a react-hook-form field
// CMP
const FormPhotoField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  fieldClassName,
  emptyText,
  buttonLabel,
  isMultiple = false,
}: FormPhotoFieldProps<Values, Output>) => {
  // VARS
  const fileInput = useRef<HTMLInputElement>(null);

  // FUNCTIONS
  const handleChoose = () => fileInput.current?.click();

  // JSX
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => {
        const photos = (field.value as PhotoPreview[] | undefined) ?? [];

        const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
          const files = Array.from(event.target.files ?? []);

          if (files.length > 0) {
            field.onChange(
              isMultiple
                ? [...photos, ...toPhotos(files)]
                : toPhotos(files.slice(0, 1)),
            );
          }

          // Lets the same photo be chosen again
          event.target.value = "";
        };

        return (
          <FormFieldLayout
            label={label}
            isLabelHidden={isLabelHidden}
            hint={hint}
            error={error}
            className={fieldClassName}
          >
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              capture="environment"
              multiple={isMultiple}
              className="hidden"
              onChange={handleFiles}
            />

            {photos.length === 0 && (
              <p className="rounded-md border border-dashed p-4 text-muted-foreground">
                {emptyText}
              </p>
            )}
            {photos.length > 0 && (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {photos.map(({ id, url }) => (
                  <img
                    key={id}
                    src={url}
                    alt={label}
                    className="aspect-[4/3] w-full rounded-md border object-cover"
                  />
                ))}
              </div>
            )}

            <div>
              <Button
                type="button"
                variant="outline"
                leftIcon={<Camera />}
                onClick={handleChoose}
              >
                {buttonLabel}
              </Button>
            </div>
          </FormFieldLayout>
        );
      }}
    />
  );
};

export default FormPhotoField;

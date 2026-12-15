// IMPORTS
import { Camera } from "lucide-react";
import { useRef, type ChangeEvent } from "react";
import { Controller, type FieldValues } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FormFieldProps } from "@/types/ui";

// TYPES
// A field of the form that holds the names of the chosen photos
type FormPhotoNamesFieldProps<Values extends FieldValues, Output> = Omit<
  FormFieldProps<Values, Output>,
  "disabled"
> & {
  // Shown when there is no photo yet
  emptyText: string;
  buttonLabel: string;
  // The button that adds a made-up photo, for the demo
  sampleLabel: string;
  getSampleName?: (count: number) => string;
  // Keeps every photo. Without it a new photo replaces the old one.
  isMultiple?: boolean;
  // Opens the camera on a tablet or phone
  usesCamera?: boolean;
};

// HELPER FUNCTIONS
const getNumberedName = (count: number) => `sample-photo-${count + 1}.jpg`;

// Photos listed by name, with buttons to add them, connected to a react-hook-form field
// TODO: upload the photos to the API, for now only their names are kept
// CMP
const FormPhotoNamesField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  fieldClassName,
  emptyText,
  buttonLabel,
  sampleLabel,
  getSampleName = getNumberedName,
  isMultiple = false,
  usesCamera = false,
}: FormPhotoNamesFieldProps<Values, Output>) => {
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
        const photos = (field.value as string[] | undefined) ?? [];

        const addPhotos = (names: string[]) => {
          if (names.length === 0) return;

          field.onChange(
            isMultiple ? [...photos, ...names] : names.slice(0, 1),
          );
        };

        const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
          const files = Array.from(event.target.files ?? []);
          addPhotos(files.map((file) => file.name));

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
            {photos.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {photos.map((photo, index) => (
                  <Badge key={`${index}-${photo}`} variant="secondary">
                    {photo}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">{emptyText}</p>
            )}

            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              capture={usesCamera ? "environment" : undefined}
              multiple={isMultiple}
              className="hidden"
              onChange={handleFiles}
            />
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="outline"
                leftIcon={<Camera />}
                onClick={handleChoose}
              >
                {buttonLabel}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => addPhotos([getSampleName(photos.length)])}
              >
                {sampleLabel}
              </Button>
            </div>
          </FormFieldLayout>
        );
      }}
    />
  );
};

export default FormPhotoNamesField;

// IMPORTS
import { ImagePlus, X } from "lucide-react";
import { useRef, type ChangeEvent } from "react";
import { Controller, type FieldValues } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import FormFieldLayout from "@/components/common/FormFieldLayout";
import PhotoPreviewThumb from "@/components/common/PhotoPreviewThumb";
import type { FormPhotoUploadFieldProps } from "@/types/ui";

// Photos chosen from the device (never the camera), shown as a preview with its name and removable, connected to a react-hook-form field. The form holds the File objects.
// CMP
const FormPhotoUploadField = <Values extends FieldValues, Output>({
  control,
  name,
  label,
  isLabelHidden,
  error,
  hint,
  fieldClassName,
  emptyText,
  buttonLabel,
  accept,
  maxPhotos,
}: FormPhotoUploadFieldProps<Values, Output>) => {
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
        const photos = (field.value as File[] | undefined) ?? [];

        const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
          const files = Array.from(event.target.files ?? []);

          if (files.length > 0) field.onChange([...photos, ...files]);

          // Lets the same photo be chosen again
          event.target.value = "";
        };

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
            {photos.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {photos.map((photo, index) => (
                  <li
                    key={`${index}-${photo.name}`}
                    className="flex items-center gap-3"
                  >
                    <PhotoPreviewThumb file={photo} />
                    <span className="min-w-0 flex-1 wrap-anywhere">
                      {photo.name}
                    </span>
                    <AppButton
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${photo.name}`}
                      onClick={() => handleRemove(index)}
                    >
                      <AppIcon icon={X} inheritColor />
                    </AppButton>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">{emptyText}</p>
            )}

            <input
              ref={fileInput}
              type="file"
              accept={accept}
              multiple
              className="hidden"
              onChange={handleFiles}
            />
            <div>
              <AppButton
                type="button"
                variant="outline"
                leftIcon={<AppIcon icon={ImagePlus} inheritColor />}
                disabled={photos.length >= maxPhotos}
                onClick={handleChoose}
              >
                {buttonLabel}
              </AppButton>
            </div>
          </FormFieldLayout>
        );
      }}
    />
  );
};

export default FormPhotoUploadField;

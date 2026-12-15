// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Camera, X } from "lucide-react";
import { useRef, type ChangeEvent } from "react";

import FormInputField from "@/components/common/FormInputField";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { PHOTO_CAPTION_SCHEMA } from "@/constants/surveyForms";
import type { PhotoCaptionValues, SurveyPhoto } from "@/types/surveys";

// TYPES
type SurveyPhotosTabProps = {
  photos: SurveyPhoto[];
  isLocked: boolean;
  onAdd: (file: File, caption: string) => void;
  onRemove: (id: string) => void;
};

// CMP CMP CMP
const SurveyPhotosTab = ({
  photos,
  isLocked,
  onAdd,
  onRemove,
}: SurveyPhotosTabProps) => {
  // VARS
  const fileInput = useRef<HTMLInputElement>(null);
  const { control, getValues } = useForm<PhotoCaptionValues>({
    resolver: zodResolver(PHOTO_CAPTION_SCHEMA),
    defaultValues: { caption: "" },
  });

  // FUNCTIONS
  const handleChoose = () => fileInput.current?.click();

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    Array.from(event.target.files ?? []).forEach((file) =>
      onAdd(file, getValues("caption").trim()),
    );
    // Lets the same photo be chosen again
    event.target.value = "";
  };

  // JSX JSX JSX
  return (
    <SectionCard title="Survey photographs" icon={Camera}>
      <div className="flex flex-col gap-4">
        {!isLocked && (
          <>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              capture="environment"
              multiple
              className="hidden"
              onChange={handleFiles}
            />
            <div>
              <Button leftIcon={<Camera />} onClick={handleChoose}>
                Take or upload photo
              </Button>
            </div>
            <FormInputField
              control={control}
              name="caption"
              label="Caption (optional)"
              placeholder="e.g. Rear pitch, broken slates"
              fieldClassName="max-w-sm"
            />
          </>
        )}

        {photos.length === 0 ? (
          <p className="text-muted-foreground">No photographs yet.</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {photos.map(({ id, url, caption: photoCaption }) => (
              <div key={id} className="relative">
                <img
                  src={url}
                  alt={photoCaption || "Survey photo"}
                  title={photoCaption}
                  className="h-24 w-32 rounded-md border object-cover"
                />
                {!isLocked && (
                  <Button
                    variant="secondary"
                    size="icon-xs"
                    aria-label="Remove photo"
                    className="absolute top-1 right-1"
                    onClick={() => onRemove(id)}
                  >
                    <X />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </SectionCard>
  );
};

export default SurveyPhotosTab;

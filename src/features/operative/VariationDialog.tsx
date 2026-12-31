// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { FilePlus2 } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import FormInputField from "@/components/common/FormInputField";
import FormPhotoUploadField from "@/components/common/FormPhotoUploadField";
import FormSavedPhotosField from "@/components/common/FormSavedPhotosField";
import FormTextareaField from "@/components/common/FormTextareaField";
import PhotoPreviewThumb from "@/components/common/PhotoPreviewThumb";
import {
  VARIATION_DEFAULTS,
  VARIATION_IMAGE_TYPES,
  VARIATION_MAX_IMAGES,
  VARIATION_SCHEMA,
} from "@/constants/operativeJob";
import {
  useCreateJobVisitVariation,
  useUpdateJobVisitVariation,
  useUploadJobVisitVariationImages,
} from "@/hooks/useJobVisitHook";
import type { VariationDialogProps, VariationValues } from "@/types/operative";

// Submits a variation on this visit, or changes one when variation is given. A new one is checked in a second dialog before it is sent
// CMP
const VariationDialog = ({
  visitId,
  variation,
  onClose,
}: VariationDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VariationValues>({
    resolver: zodResolver(VARIATION_SCHEMA),
    // NOTE: the saved images are temporary URLs. They are sent back as received to keep them. A read of the visit must not reset what is being typed, so these are only defaults
    defaultValues: variation
      ? {
          title: variation.title,
          description: variation.description,
          keptImages: variation.images,
          images: [],
        }
      : VARIATION_DEFAULTS,
  });
  const { mutate: uploadImages, isPending: isUploading } =
    useUploadJobVisitVariationImages();
  const { mutate: submitVariation, isPending: isSubmitting } =
    useCreateJobVisitVariation();
  const { mutate: updateVariation, isPending: isUpdating } =
    useUpdateJobVisitVariation();
  const isPending = isUploading || isSubmitting || isUpdating;
  const keptImages = useWatch({ control, name: "keptImages" });
  const isEdit = variation !== undefined;
  const submitLabel = isEdit ? "Save changes" : "Submit variation";
  // The values waiting to be confirmed, null while the form is shown
  const [reviewing, setReviewing] = useState<VariationValues | null>(null);

  // FUNCTIONS
  const handleSave = ({
    title,
    description,
    keptImages,
    images,
  }: VariationValues) => {
    // After a failure the dialog stays open, so the leader can try again
    const save = (newKeys: string[]) => {
      const options = { onSuccess: onClose };

      if (variation) {
        updateVariation(
          {
            jobVisitId: visitId,
            variationId: variation._id,
            title,
            description,
            // The complete list: the saved images to keep (URLs as received) and the new uploads (keys)
            images: [...keptImages, ...newKeys],
          },
          options,
        );
        return;
      }

      submitVariation(
        {
          jobVisitId: visitId,
          title,
          description,
          // The images are optional, so an empty list is not sent
          ...(newKeys.length > 0 && { images: newKeys }),
        },
        options,
      );
    };

    if (images.length === 0) {
      save([]);
      return;
    }

    // The variation takes the keys of the uploaded images, never the files
    uploadImages({ jobVisitId: visitId, images }, { onSuccess: save });
  };

  const handleConfirm = () => {
    if (reviewing) handleSave(reviewing);
  };

  // JSX
  return (
    <>
      {/* NOTE: one dialog at a time. The form keeps its values while the confirmation is shown */}
      <AppDialog
        open={reviewing === null}
        onClose={onClose}
        icon={FilePlus2}
        title={isEdit ? "Edit variation" : "Submit variation"}
        description="Extra work found on site for this visit."
        isLocked={isPending}
        onSubmit={handleSubmit(isEdit ? handleSave : setReviewing)}
        footer={
          <AppButton type="submit" loading={isPending}>
            {submitLabel}
          </AppButton>
        }
      >
        <FormInputField
          control={control}
          name="title"
          label="Title *"
          error={errors.title?.message}
        />
        <FormTextareaField
          control={control}
          name="description"
          label="Description *"
          placeholder="Describe the extra work that is needed..."
          error={errors.description?.message}
        />
        <FormSavedPhotosField
          control={control}
          name="keptImages"
          label="Saved images"
          hint="Remove an image to delete it from the variation"
        />
        <FormPhotoUploadField
          control={control}
          name="images"
          label={isEdit ? "Add images" : "Images"}
          hint={`JPEG or PNG, up to ${VARIATION_MAX_IMAGES} images in total`}
          emptyText="No images added."
          buttonLabel="Upload from device"
          accept={VARIATION_IMAGE_TYPES.join(",")}
          maxPhotos={VARIATION_MAX_IMAGES - keptImages.length}
          error={errors.images?.message}
        />
      </AppDialog>

      {reviewing && (
        <ConfirmDialog
          open
          title="Confirm variation"
          description="Check the details before you submit."
          message="You can change or delete it while it is still a draft."
          confirmLabel="Confirm and submit"
          icon={FilePlus2}
          onConfirm={handleConfirm}
          onClose={() => setReviewing(null)}
          isPending={isPending}
        >
          <dl className="flex flex-col gap-3">
            <div>
              <dt className="text-muted-foreground">Title</dt>
              <dd className="font-medium wrap-anywhere">{reviewing.title}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Description</dt>
              <dd className="wrap-anywhere whitespace-pre-line">
                {reviewing.description}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">
                Images ({reviewing.images.length})
              </dt>
              <dd className="flex flex-wrap gap-2">
                {reviewing.images.map((image, index) => (
                  <PhotoPreviewThumb
                    key={`${index}-${image.name}`}
                    file={image}
                  />
                ))}
              </dd>
            </div>
          </dl>
        </ConfirmDialog>
      )}
    </>
  );
};

export default VariationDialog;

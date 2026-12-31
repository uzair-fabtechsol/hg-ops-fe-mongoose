// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { FilePlus2 } from "lucide-react";
import { useForm } from "react-hook-form";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormPhotoUploadField from "@/components/common/FormPhotoUploadField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  VARIATION_DEFAULTS,
  VARIATION_IMAGE_TYPES,
  VARIATION_MAX_IMAGES,
  VARIATION_SCHEMA,
} from "@/constants/operativeJob";
import {
  useCreateJobVisitVariation,
  useUploadJobVisitVariationImages,
} from "@/hooks/useJobVisitHook";
import type { VariationDialogProps, VariationValues } from "@/types/operative";

// Submits the extra work found on site for this visit
// CMP
const VariationDialog = ({ visitId, onClose }: VariationDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VariationValues>({
    resolver: zodResolver(VARIATION_SCHEMA),
    defaultValues: VARIATION_DEFAULTS,
  });
  const { mutate: uploadImages, isPending: isUploading } =
    useUploadJobVisitVariationImages();
  const { mutate: submitVariation, isPending: isSubmitting } =
    useCreateJobVisitVariation();
  const isPending = isUploading || isSubmitting;

  // FUNCTIONS
  const handleSave = ({ title, description, images }: VariationValues) => {
    // After a failure the dialog stays open, so the leader can try again
    const submit = (keys: string[]) =>
      submitVariation(
        {
          jobVisitId: visitId,
          title,
          description,
          // The images are optional, so an empty list is not sent
          ...(keys.length > 0 && { images: keys }),
        },
        { onSuccess: onClose },
      );

    if (images.length === 0) {
      submit([]);
      return;
    }

    // The variation takes the keys of the uploaded images, never the files
    uploadImages({ jobVisitId: visitId, images }, { onSuccess: submit });
  };

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      icon={FilePlus2}
      title="Submit variation"
      description="Extra work found on site for this visit."
      isLocked={isPending}
      onSubmit={handleSubmit(handleSave)}
      footer={
        <AppButton type="submit" disabled={isPending}>
          Submit variation
        </AppButton>
      }
    >
      <AppAlert
        variant="warning"
        title="A variation can be submitted only once"
        description="It cannot be changed or removed afterwards."
      />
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
      <FormPhotoUploadField
        control={control}
        name="images"
        label="Images"
        hint={`JPEG or PNG, up to ${VARIATION_MAX_IMAGES} images`}
        emptyText="No images added."
        buttonLabel="Upload from device"
        accept={VARIATION_IMAGE_TYPES.join(",")}
        maxPhotos={VARIATION_MAX_IMAGES}
        error={errors.images?.message}
      />
    </AppDialog>
  );
};

export default VariationDialog;

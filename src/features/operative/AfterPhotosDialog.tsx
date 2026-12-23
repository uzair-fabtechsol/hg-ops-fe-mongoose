// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormPhotoUploadField from "@/components/common/FormPhotoUploadField";
import {
  AFTER_PHOTO_TYPES,
  AFTER_PHOTOS_DEFAULTS,
  AFTER_PHOTOS_SCHEMA,
} from "@/constants/operativeJob";
import type {
  AfterPhotosDialogProps,
  AfterPhotosValues,
} from "@/types/operative";

// Adds after photos to this visit
// CMP
const AfterPhotosDialog = ({
  open,
  onClose,
  onSubmit,
  isPending,
  maxPhotos,
}: AfterPhotosDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AfterPhotosValues>({
    resolver: zodResolver(AFTER_PHOTOS_SCHEMA),
    defaultValues: AFTER_PHOTOS_DEFAULTS,
  });

  // FUNCTIONS
  const handleClose = () => {
    reset();
    onClose();
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={Camera}
      title="Add after photos"
      description="Photos taken after the work is done."
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <AppButton type="submit" disabled={isPending}>
          Add photos
        </AppButton>
      }
    >
      <FormPhotoUploadField
        control={control}
        name="photos"
        label="Photos *"
        hint={`JPEG or PNG, ${maxPhotos} more can be added to this visit`}
        emptyText="No photos added."
        buttonLabel="Upload from device"
        accept={AFTER_PHOTO_TYPES.join(",")}
        maxPhotos={maxPhotos}
        error={errors.photos?.message}
      />
    </AppDialog>
  );
};

export default AfterPhotosDialog;

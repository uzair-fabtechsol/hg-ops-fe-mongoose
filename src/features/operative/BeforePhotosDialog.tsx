// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormPhotoUploadField from "@/components/common/FormPhotoUploadField";
import {
  BEFORE_PHOTO_TYPES,
  BEFORE_PHOTOS_DEFAULTS,
  BEFORE_PHOTOS_SCHEMA,
} from "@/constants/operativeJob";
import type {
  BeforePhotosDialogProps,
  BeforePhotosValues,
} from "@/types/operative";

// Adds before photos to this visit
// CMP
const BeforePhotosDialog = ({
  open,
  onClose,
  onSubmit,
  isPending,
  maxPhotos,
}: BeforePhotosDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BeforePhotosValues>({
    resolver: zodResolver(BEFORE_PHOTOS_SCHEMA),
    defaultValues: BEFORE_PHOTOS_DEFAULTS,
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
      title="Add before photos"
      description="Photos taken before the work starts."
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
        accept={BEFORE_PHOTO_TYPES.join(",")}
        maxPhotos={maxPhotos}
        error={errors.photos?.message}
      />
    </AppDialog>
  );
};

export default BeforePhotosDialog;

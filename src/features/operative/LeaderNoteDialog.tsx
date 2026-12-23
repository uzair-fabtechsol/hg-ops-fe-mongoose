// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { NotebookPen } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormPhotoUploadField from "@/components/common/FormPhotoUploadField";
import FormSavedPhotosField from "@/components/common/FormSavedPhotosField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  LEADER_NOTE_DEFAULTS,
  LEADER_NOTE_IMAGE_TYPES,
  LEADER_NOTE_MAX_IMAGES,
  LEADER_NOTE_SCHEMA,
} from "@/constants/operativeJob";
import type {
  LeaderNoteDialogProps,
  LeaderNoteValues,
} from "@/types/operative";

// Adds a leader note to this visit, or changes one when note is given
// CMP
const LeaderNoteDialog = ({
  open,
  note,
  onClose,
  onSubmit,
  isPending,
}: LeaderNoteDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeaderNoteValues>({
    resolver: zodResolver(LEADER_NOTE_SCHEMA),
    // NOTE: the saved images are temporary URLs. They are sent back as received to keep them, and new files are added beside them.
    values: note
      ? {
          title: note.title,
          description: note.description,
          keptImages: note.images,
          images: [],
        }
      : LEADER_NOTE_DEFAULTS,
  });
  const keptImages = useWatch({ control, name: "keptImages" });
  const isEdit = note !== undefined;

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
      icon={NotebookPen}
      title={isEdit ? "Edit leader note" : "Add leader note"}
      description="This note belongs to this visit."
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <AppButton type="submit" disabled={isPending}>
          {isEdit ? "Save changes" : "Add leader note"}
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
        placeholder="Type what the office or the next gang needs to know..."
        error={errors.description?.message}
      />
      <FormSavedPhotosField
        control={control}
        name="keptImages"
        label="Saved images"
        hint="Remove an image to delete it from the note"
      />
      <FormPhotoUploadField
        control={control}
        name="images"
        label="Add images"
        hint={`JPEG or PNG, up to ${LEADER_NOTE_MAX_IMAGES} images in total`}
        emptyText="No images added."
        buttonLabel="Upload from device"
        accept={LEADER_NOTE_IMAGE_TYPES.join(",")}
        maxPhotos={LEADER_NOTE_MAX_IMAGES - keptImages.length}
        error={errors.images?.message}
      />
    </AppDialog>
  );
};

export default LeaderNoteDialog;

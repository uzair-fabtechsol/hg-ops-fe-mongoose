// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Boxes, PencilLine } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  MATERIAL_CATEGORY_FORM_DEFAULT_VALUES,
  MATERIAL_CATEGORY_SCHEMA,
  MATERIAL_CATEGORY_STATUS_OPTIONS,
} from "@/constants/materialCategory";
import {
  useCreateMaterialCategory,
  useUpdateMaterialCategory,
} from "@/hooks/useMaterialCategoryHook";
import type {
  MaterialCategory,
  UpdateMaterialCategoryRequestBody,
} from "@/response-types/materialCategoryResponseType";
import type {
  MaterialCategoryDialogProps,
  MaterialCategoryValues,
} from "@/types/admin";

// HELPER FUNCTIONS
const getFormValues = ({
  title,
  description,
  status,
}: MaterialCategory): MaterialCategoryValues => ({
  title,
  description: description ?? "",
  status,
});

// The update API takes only what changed
const getUpdateBody = (
  values: MaterialCategoryValues,
  materialCategory: MaterialCategory,
): UpdateMaterialCategoryRequestBody => {
  const update: UpdateMaterialCategoryRequestBody = {};
  // The API takes null, not an empty text, for no description
  const description = values.description || null;

  if (values.title !== materialCategory.title) update.title = values.title;
  if (description !== materialCategory.description) {
    update.description = description;
  }
  if (values.status !== materialCategory.status) update.status = values.status;

  return update;
};

// Form to add a material category or edit one
// NOTE: mount it only while it is open, so it always starts from the category's current details
// CMP
const MaterialCategoryDialog = ({
  onClose,
  materialCategory,
}: MaterialCategoryDialogProps) => {
  // VARS
  const isEditing = materialCategory !== undefined;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<MaterialCategoryValues>({
    resolver: zodResolver(MATERIAL_CATEGORY_SCHEMA),
    defaultValues: materialCategory
      ? getFormValues(materialCategory)
      : MATERIAL_CATEGORY_FORM_DEFAULT_VALUES,
  });
  const { mutate: createCategory, isPending: isCreating } =
    useCreateMaterialCategory();
  const { mutate: updateCategory, isPending: isUpdating } =
    useUpdateMaterialCategory();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleValidSubmit = (values: MaterialCategoryValues) => {
    if (!materialCategory) {
      createCategory(
        { ...values, description: values.description || null },
        { onSuccess: onClose },
      );
      return;
    }

    const update = getUpdateBody(values, materialCategory);
    // The API rejects an update with nothing in it
    if (Object.keys(update).length === 0) {
      onClose();
      return;
    }

    updateCategory(
      { materialCategoryId: materialCategory._id, body: update },
      { onSuccess: onClose },
    );
  };

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      icon={isEditing ? PencilLine : Boxes}
      title={isEditing ? "Edit material category" : "Add material category"}
      description={
        isEditing ? "Update this category." : "Create a new category."
      }
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Add category"}
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="title"
        label="Title"
        placeholder="e.g. Fixings"
        error={errors.title?.message}
      />

      <FormTextareaField
        control={control}
        name="description"
        label="Description (optional)"
        rows={3}
        placeholder="e.g. Nails, screws and clips"
        error={errors.description?.message}
      />

      <FormSelectField
        control={control}
        name="status"
        label="Status"
        options={MATERIAL_CATEGORY_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default MaterialCategoryDialog;

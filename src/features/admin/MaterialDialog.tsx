// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Package, PencilLine } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSearchSelect from "@/components/common/FormSearchSelect";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import { MATERIAL_CATEGORY_OPTIONS_PER_PAGE } from "@/constants/materialCategory";
import {
  MATERIAL_FORM_DEFAULT_VALUES,
  MATERIAL_SCHEMA,
  MATERIAL_STATUS_OPTIONS,
  MATERIAL_UNIT_OPTIONS,
} from "@/constants/materials";
import { useGetMaterialCategories } from "@/hooks/useMaterialCategoryHook";
import { useCreateMaterial, useUpdateMaterial } from "@/hooks/useMaterialHook";
import type {
  Material,
  UpdateMaterialRequestBody,
} from "@/response-types/materialResponseType";
import type { MaterialDialogProps, MaterialValues } from "@/types/admin";
import { penceToPounds } from "@/utils/format";

// HELPER FUNCTIONS
const getFormValues = (material: Material): MaterialValues => ({
  categoryId: material.categoryDetails._id,
  title: material.title,
  unit: material.unit,
  // A material saved before prices existed has none
  price:
    material.priceInPence === null
      ? ""
      : penceToPounds(material.priceInPence).toFixed(2),
  description: material.description ?? "",
  status: material.status,
});

// The update API takes only what changed
const getUpdateBody = (
  values: MaterialValues,
  material: Material,
): UpdateMaterialRequestBody => {
  const update: UpdateMaterialRequestBody = {};
  // The API takes null, not an empty text, for no description
  const description = values.description || null;

  if (values.categoryId !== material.categoryDetails._id) {
    update.categoryId = values.categoryId;
  }
  if (values.title !== material.title) update.title = values.title;
  if (values.unit !== material.unit) update.unit = values.unit;
  // NOTE: compared in pence, as the server keeps the price
  if (Math.round(Number(values.price) * 100) !== material.priceInPence) {
    update.price = Number(values.price);
  }
  if (description !== material.description) update.description = description;
  if (values.status !== material.status) update.status = values.status;

  return update;
};

// Form to add a material or edit one
// NOTE: mount it only while it is open, so it always starts from the material's current details
// CMP
const MaterialDialog = ({ onClose, material }: MaterialDialogProps) => {
  // VARS
  const isEditing = material !== undefined;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<MaterialValues>({
    resolver: zodResolver(MATERIAL_SCHEMA),
    defaultValues: material
      ? getFormValues(material)
      : MATERIAL_FORM_DEFAULT_VALUES,
  });

  const [categorySearch, setCategorySearch] = useState("");
  const [categoryPage, setCategoryPage] = useState(1);
  // Only active categories can be picked. The one the material already has stays chosen.
  const categories = useGetMaterialCategories({
    page: categoryPage,
    limit: MATERIAL_CATEGORY_OPTIONS_PER_PAGE,
    search: categorySearch || undefined,
    status: "active",
    sortBy: "title",
    sortOrder: "asc",
  });
  const categoryOptions =
    categories.data?.data.materialCategories.map(({ _id, title }) => ({
      value: _id,
      label: title,
    })) ?? [];
  const initialCategories = material
    ? [
        {
          value: material.categoryDetails._id,
          label: material.categoryDetails.title,
        },
      ]
    : [];

  const { mutate: createMaterial, isPending: isCreating } = useCreateMaterial();
  const { mutate: updateMaterial, isPending: isUpdating } = useUpdateMaterial();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleCategorySearch = (value: string) => {
    setCategorySearch(value);
    // A new search starts again from the first page
    setCategoryPage(1);
  };

  const handleValidSubmit = (values: MaterialValues) => {
    if (!material) {
      createMaterial(
        {
          ...values,
          price: Number(values.price),
          description: values.description || null,
        },
        { onSuccess: onClose },
      );
      return;
    }

    const update = getUpdateBody(values, material);
    // The API rejects an update with nothing in it
    if (Object.keys(update).length === 0) {
      onClose();
      return;
    }

    updateMaterial(
      { materialId: material._id, body: update },
      { onSuccess: onClose },
    );
  };

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      icon={isEditing ? PencilLine : Package}
      title={isEditing ? "Edit material" : "Add material"}
      description={
        isEditing ? "Update this material." : "Create a new material."
      }
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Add material"}
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="title"
        label="Title"
        placeholder="e.g. 50mm clout nails"
        error={errors.title?.message}
      />

      <FormSearchSelect
        control={control}
        name="categoryId"
        label="Category"
        placeholder="Choose the category"
        searchPlaceholder="Search categories"
        options={categoryOptions}
        initialOptions={initialCategories}
        onSearchChange={handleCategorySearch}
        page={categoryPage}
        pageCount={categories.data?.data.pagination.totalPages ?? 1}
        totalCount={categories.data?.data.pagination.totalDocuments ?? 0}
        onPageChange={setCategoryPage}
        isLoading={categories.isFetching}
        emptyText={
          categories.isError
            ? "The categories could not be loaded"
            : "No categories found"
        }
        error={errors.categoryId?.message}
      />

      <FormSelectField
        control={control}
        name="unit"
        label="Unit"
        options={MATERIAL_UNIT_OPTIONS}
        error={errors.unit?.message}
      />

      <FormInputField
        control={control}
        name="price"
        label="Price of one unit (£)"
        inputMode="decimal"
        placeholder="e.g. 5.99"
        error={errors.price?.message}
      />

      <FormTextareaField
        control={control}
        name="description"
        label="Description (optional)"
        rows={3}
        error={errors.description?.message}
      />

      <FormSelectField
        control={control}
        name="status"
        label="Status"
        options={MATERIAL_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default MaterialDialog;

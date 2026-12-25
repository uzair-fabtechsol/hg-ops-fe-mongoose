// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { PencilLine, Truck } from "lucide-react";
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
  SUPPLIER_FORM_DEFAULT_VALUES,
  SUPPLIER_SCHEMA,
  SUPPLIER_STATUS_OPTIONS,
} from "@/constants/supplier";
import { useGetMaterialCategories } from "@/hooks/useMaterialCategoryHook";
import { useCreateSupplier, useUpdateSupplier } from "@/hooks/useSupplierHook";
import type {
  CreateSupplierRequestBody,
  Supplier,
  UpdateSupplierRequestBody,
} from "@/response-types/supplierResponseType";
import type { SupplierDialogProps, SupplierValues } from "@/types/admin";

// HELPER FUNCTIONS
const getFormValues = (supplier: Supplier): SupplierValues => ({
  name: supplier.name,
  categoryIds: supplier.categoryDetails.map(({ _id }) => _id),
  contactName: supplier.contactName ?? "",
  phone: supplier.phone ?? "",
  email: supplier.email ?? "",
  fullAddress: supplier.fullAddress ?? "",
  vatNumber: supplier.vatNumber ?? "",
  paymentTermDays: supplier.paymentTermDays?.toString() ?? "",
  description: supplier.description ?? "",
  status: supplier.status,
});

// The API takes null, not an empty text, for an unknown value
const getRequestBody = (values: SupplierValues): CreateSupplierRequestBody => ({
  name: values.name,
  categoryIds: values.categoryIds,
  contactName: values.contactName || null,
  phone: values.phone || null,
  // The server saves it in lowercase
  email: values.email.toLowerCase() || null,
  fullAddress: values.fullAddress || null,
  vatNumber: values.vatNumber || null,
  paymentTermDays:
    values.paymentTermDays === "" ? null : Number(values.paymentTermDays),
  description: values.description || null,
  status: values.status,
});

// The update API takes only what changed
const getUpdateBody = (
  body: CreateSupplierRequestBody,
  supplier: Supplier,
): UpdateSupplierRequestBody => {
  const saved = getRequestBody(getFormValues(supplier));
  // NOTE: the categories are compared without their order
  const isSame = (key: keyof CreateSupplierRequestBody) =>
    key === "categoryIds"
      ? [...body.categoryIds].sort().join() ===
        [...saved.categoryIds].sort().join()
      : body[key] === saved[key];

  return Object.fromEntries(
    Object.entries(body).filter(
      ([key]) => !isSame(key as keyof CreateSupplierRequestBody),
    ),
  );
};

// Form to add a supplier or edit one
// NOTE: mount it only while it is open, so it always starts from the supplier's current details
// CMP
const SupplierDialog = ({ onClose, supplier }: SupplierDialogProps) => {
  // VARS
  const isEditing = supplier !== undefined;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SupplierValues>({
    resolver: zodResolver(SUPPLIER_SCHEMA),
    defaultValues: supplier
      ? getFormValues(supplier)
      : SUPPLIER_FORM_DEFAULT_VALUES,
  });

  const [categorySearch, setCategorySearch] = useState("");
  const [categoryPage, setCategoryPage] = useState(1);
  // Only active categories can be picked. One the supplier already has stays chosen.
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
  const initialCategories =
    supplier?.categoryDetails.map(({ _id, title }) => ({
      value: _id,
      label: title,
    })) ?? [];

  const { mutate: createSupplier, isPending: isCreating } = useCreateSupplier();
  const { mutate: updateSupplier, isPending: isUpdating } = useUpdateSupplier();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleCategorySearch = (value: string) => {
    setCategorySearch(value);
    // A new search starts again from the first page
    setCategoryPage(1);
  };

  const handleValidSubmit = (values: SupplierValues) => {
    const body = getRequestBody(values);

    if (!supplier) {
      createSupplier(body, { onSuccess: onClose });
      return;
    }

    const update = getUpdateBody(body, supplier);
    // The API rejects an update with nothing in it
    if (Object.keys(update).length === 0) {
      onClose();
      return;
    }

    updateSupplier(
      { supplierId: supplier._id, body: update },
      { onSuccess: onClose },
    );
  };

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      size="lg"
      icon={isEditing ? PencilLine : Truck}
      title={isEditing ? "Edit supplier" : "Add supplier"}
      description={
        isEditing ? "Update this supplier." : "Create a new supplier."
      }
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Add supplier"}
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="name"
        label="Name"
        placeholder="e.g. ABC Roofing Supplies"
        error={errors.name?.message}
      />

      <FormSearchSelect
        control={control}
        name="categoryIds"
        label="Material categories"
        isMultiple
        placeholder="Choose the categories"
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
        error={errors.categoryIds?.message}
      />

      <FormInputField
        control={control}
        name="contactName"
        label="Contact name (optional)"
        placeholder="e.g. John Smith"
        error={errors.contactName?.message}
      />

      <FormInputField
        control={control}
        name="phone"
        label="Phone (optional)"
        type="tel"
        placeholder="e.g. +44 20 7946 0000"
        error={errors.phone?.message}
      />

      <FormInputField
        control={control}
        name="email"
        label="Email (optional)"
        inputMode="email"
        placeholder="e.g. sales@example.com"
        error={errors.email?.message}
      />

      <FormTextareaField
        control={control}
        name="fullAddress"
        label="Full address (optional)"
        rows={2}
        error={errors.fullAddress?.message}
      />

      <FormInputField
        control={control}
        name="vatNumber"
        label="VAT number (optional)"
        placeholder="e.g. GB123456789"
        error={errors.vatNumber?.message}
      />

      <FormInputField
        control={control}
        name="paymentTermDays"
        label="Payment term in days (optional)"
        inputMode="numeric"
        placeholder="e.g. 30"
        error={errors.paymentTermDays?.message}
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
        options={SUPPLIER_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default SupplierDialog;

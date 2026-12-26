// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { PencilLine, Van as VanIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSearchSelect from "@/components/common/FormSearchSelect";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  NO_GANG_OPTION,
  VAN_FORM_DEFAULT_VALUES,
  VAN_GANG_OPTIONS_PER_PAGE,
  VAN_SCHEMA,
  VAN_STATUS_OPTIONS,
} from "@/constants/van";
import { useGetGangs } from "@/hooks/gangHooks";
import { useCreateVan, useUpdateVan } from "@/hooks/useVanHook";
import type {
  UpdateVanRequestBody,
  Van,
} from "@/response-types/vanResponseType";
import type { VanDialogProps, VanValues } from "@/types/admin";

// HELPER FUNCTIONS
const getFormValues = (van: Van): VanValues => ({
  registrationNumber: van.registrationNumber,
  name: van.name,
  gangId: van.gangDetails?._id ?? "",
  description: van.description ?? "",
  status: van.status,
});

// The update API takes only what changed
const getUpdateBody = (values: VanValues, van: Van): UpdateVanRequestBody => {
  const update: UpdateVanRequestBody = {};
  // The API takes null, not an empty text, for no gang and no description
  const gangId = values.gangId || null;
  const description = values.description || null;

  if (values.registrationNumber !== van.registrationNumber) {
    update.registrationNumber = values.registrationNumber;
  }
  if (values.name !== van.name) update.name = values.name;
  if (gangId !== (van.gangDetails?._id ?? null)) update.gangId = gangId;
  if (description !== van.description) update.description = description;
  if (values.status !== van.status) update.status = values.status;

  return update;
};

// Form to add a van or edit one
// NOTE: mount it only while it is open, so it always starts from the van's current details
// CMP
const VanDialog = ({ onClose, van }: VanDialogProps) => {
  // VARS
  const isEditing = van !== undefined;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VanValues>({
    resolver: zodResolver(VAN_SCHEMA),
    defaultValues: van ? getFormValues(van) : VAN_FORM_DEFAULT_VALUES,
  });

  const [gangSearch, setGangSearch] = useState("");
  const [gangPage, setGangPage] = useState(1);
  // NOTE: only a roofing gang can have a van. The server refuses a gang that already has one.
  const gangs = useGetGangs({
    page: gangPage,
    limit: VAN_GANG_OPTIONS_PER_PAGE,
    search: gangSearch || undefined,
    type: "roofing",
    status: "active",
    sortBy: "gangCode",
    sortOrder: "asc",
  });
  const gangOptions =
    gangs.data?.data.gangs.map(({ _id, gangCode }) => ({
      value: _id,
      label: gangCode,
    })) ?? [];
  const initialGangs = van?.gangDetails
    ? [{ value: van.gangDetails._id, label: van.gangDetails.gangCode }]
    : [];

  const { mutate: createVan, isPending: isCreating } = useCreateVan();
  const { mutate: updateVan, isPending: isUpdating } = useUpdateVan();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleGangSearch = (value: string) => {
    setGangSearch(value);
    // A new search starts again from the first page
    setGangPage(1);
  };

  const handleValidSubmit = (values: VanValues) => {
    if (!van) {
      createVan(
        {
          ...values,
          gangId: values.gangId || null,
          description: values.description || null,
        },
        { onSuccess: onClose },
      );
      return;
    }

    const update = getUpdateBody(values, van);
    // The API rejects an update with nothing in it
    if (Object.keys(update).length === 0) {
      onClose();
      return;
    }

    updateVan({ vanId: van._id, body: update }, { onSuccess: onClose });
  };

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      icon={isEditing ? PencilLine : VanIcon}
      title={isEditing ? "Edit van" : "Add van"}
      description={isEditing ? "Update this van." : "Create a new van."}
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Add van"}
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="registrationNumber"
        label="Registration number"
        placeholder="e.g. AB12 CDE"
        error={errors.registrationNumber?.message}
      />

      <FormInputField
        control={control}
        name="name"
        label="Name"
        placeholder="e.g. Van 1"
        error={errors.name?.message}
      />

      <FormSearchSelect
        control={control}
        name="gangId"
        label="Roofing gang (optional)"
        placeholder="Choose the gang"
        searchPlaceholder="Search gang codes"
        options={gangOptions}
        initialOptions={initialGangs}
        pinnedOption={NO_GANG_OPTION}
        onSearchChange={handleGangSearch}
        page={gangPage}
        pageCount={gangs.data?.data.pagination.totalPages ?? 1}
        totalCount={gangs.data?.data.pagination.totalDocuments ?? 0}
        onPageChange={setGangPage}
        isLoading={gangs.isFetching}
        emptyText={
          gangs.isError ? "The gangs could not be loaded" : "No gangs found"
        }
        error={errors.gangId?.message}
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
        options={VAN_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default VanDialog;

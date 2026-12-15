// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { List, PencilLine } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSearchSelect from "@/components/common/FormSearchSelect";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  SOR_LINE_FORM_DEFAULT_VALUES,
  SOR_LINE_SCHEMA,
  SOR_LINE_STATUS_OPTIONS,
  SOR_LINE_UNIT_OPTIONS,
} from "@/constants/sorLine";
import { COMPANIES_PER_PAGE } from "@/constants/user";
import { useGetCompanies } from "@/hooks/useCompanyHook";
import { useCreateSorLine, useUpdateSorLine } from "@/hooks/useSorLineHook";
import type {
  CreateSorLineRequestBody,
  SorLineWithCompany,
  UpdateSorLineRequestBody,
} from "@/response-types/sorLineResponseType";
import type { SorLineDialogProps, SorLineValues } from "@/types/admin";
import { penceToPounds } from "@/utils/format";

// HELPER FUNCTIONS
const getFormValues = (sorLine: SorLineWithCompany): SorLineValues => ({
  code: sorLine.code,
  description: sorLine.description,
  unit: sorLine.unit,
  rate: penceToPounds(sorLine.rateInPence).toFixed(2),
  status: sorLine.status,
  companyId: sorLine.companyDetails?.id ?? "",
});

// The update API takes only what changed
const getUpdateBody = (
  body: CreateSorLineRequestBody,
  sorLine: SorLineWithCompany,
): UpdateSorLineRequestBody => {
  const update: UpdateSorLineRequestBody = {};

  if (body.code !== sorLine.code) update.code = body.code;
  if (body.description !== sorLine.description) {
    update.description = body.description;
  }
  if (body.unit !== sorLine.unit) update.unit = body.unit;
  // Compared in whole pence, so a rate such as 5.1 and 5.10 is the same
  if (Math.round(body.rate * 100) !== sorLine.rateInPence) {
    update.rate = body.rate;
  }
  if (body.status !== sorLine.status) update.status = body.status;
  if (body.companyId !== sorLine.companyDetails?.id) {
    update.companyId = body.companyId;
  }

  return update;
};

// Form to add a SOR line or edit one
// NOTE: mount it only while it is open, so it always starts from the SOR line's current details
// CMP
const SorLineDialog = ({ open, onClose, sorLine }: SorLineDialogProps) => {
  // VARS
  const isEditing = sorLine !== undefined;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SorLineValues, unknown, CreateSorLineRequestBody>({
    resolver: zodResolver(SOR_LINE_SCHEMA),
    defaultValues: sorLine
      ? getFormValues(sorLine)
      : SOR_LINE_FORM_DEFAULT_VALUES,
  });

  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);
  const companies = useGetCompanies({
    page: companyPage,
    limit: COMPANIES_PER_PAGE,
    search: companySearch || undefined,
  });
  const companyOptions =
    companies.data?.data.companies.map(({ id, registeredBusinessName }) => ({
      value: id,
      label: registeredBusinessName,
    })) ?? [];
  const initialCompanies = sorLine?.companyDetails
    ? [
        {
          value: sorLine.companyDetails.id,
          label: sorLine.companyDetails.registeredBusinessName,
        },
      ]
    : [];

  const { mutate: createSorLine, isPending: isCreating } = useCreateSorLine();
  const { mutate: updateSorLine, isPending: isUpdating } = useUpdateSorLine();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleCompanySearch = (value: string) => {
    setCompanySearch(value);
    // A new search starts again from the first page
    setCompanyPage(1);
  };

  const handleValidSubmit = (body: CreateSorLineRequestBody) => {
    if (!sorLine) {
      createSorLine(body, { onSuccess: onClose });
      return;
    }

    const update = getUpdateBody(body, sorLine);
    // The API rejects an update with nothing in it
    if (Object.keys(update).length === 0) {
      onClose();
      return;
    }

    updateSorLine(
      { sorLineId: sorLine.id, body: update },
      { onSuccess: onClose },
    );
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={isEditing ? PencilLine : List}
      title={isEditing ? "Edit SOR line" : "Add SOR line"}
      description={
        isEditing ? "Update this SOR line." : "Create a new SOR line."
      }
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Add SOR line"}
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="code"
        label="Code"
        placeholder="e.g. R100"
        error={errors.code?.message}
      />

      <FormTextareaField
        control={control}
        name="description"
        label="Description"
        rows={3}
        placeholder="e.g. Strip and re-tile roof"
        error={errors.description?.message}
      />

      <FormSelectField
        control={control}
        name="unit"
        label="Unit"
        options={SOR_LINE_UNIT_OPTIONS}
        error={errors.unit?.message}
      />

      <FormInputField
        control={control}
        name="rate"
        label="Rate (£)"
        hint="In pounds, for example 5.99."
        inputMode="decimal"
        placeholder="e.g. 5.99"
        error={errors.rate?.message}
      />

      <FormSearchSelect
        control={control}
        name="companyId"
        label="Company"
        placeholder="Choose the company"
        searchPlaceholder="Search companies"
        options={companyOptions}
        initialOptions={initialCompanies}
        onSearchChange={handleCompanySearch}
        page={companyPage}
        pageCount={companies.data?.data.pagination.totalPages ?? 1}
        totalCount={companies.data?.data.pagination.totalDocuments ?? 0}
        onPageChange={setCompanyPage}
        isLoading={companies.isFetching}
        emptyText={
          companies.isError
            ? "The companies could not be loaded"
            : "No companies found"
        }
        error={errors.companyId?.message}
      />

      <FormSelectField
        control={control}
        name="status"
        label="Status"
        options={SOR_LINE_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default SorLineDialog;

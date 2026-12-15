// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { PencilLine, UserPlus } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSearchSelect from "@/components/common/FormSearchSelect";
import FormSection from "@/components/common/FormSection";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  CLIENT_FORM_DEFAULT_VALUES,
  CLIENT_SCHEMA,
  CLIENT_SOURCE_TYPE_OPTIONS,
  CLIENT_STATUS_OPTIONS,
  CLIENT_TYPE_OPTIONS,
} from "@/constants/client";
import { COMPANIES_PER_PAGE } from "@/constants/user";
import { useCreateClient, useUpdateClient } from "@/hooks/clientHooks";
import { useGetCompanies } from "@/hooks/useCompanyHook";
import type {
  Client,
  CreateClientRequestBody,
  UpdateClientRequestBody,
} from "@/response-types/clientResponseType";
import type { ClientFormDialogProps, ClientValues } from "@/types/admin";

// HELPER FUNCTIONS
const getFormValues = (client: Client): ClientValues => ({
  fullName: client.fullName,
  clientType: client.clientType,
  registeredBusinessName: client.registeredBusinessName ?? "",
  companyNumber: client.companyNumber ?? "",
  vatNumber: client.vatNumber ?? "",
  email: client.email,
  phone: client.phone,
  fullAddress: client.fullAddress,
  sourceType: client.source.type,
  sourcePlatformName: client.source.platformName ?? "",
  sourcePlatformReference: client.source.platformReference ?? "",
  sourceDescription: client.source.description ?? "",
  status: client.status,
  notes: client.notes ?? "",
  companyIds: client.companyDetails.map(({ _id: id }) => id),
});

// The update API takes only what changed
const getUpdateBody = (
  body: CreateClientRequestBody,
  initial: ClientValues,
): UpdateClientRequestBody => {
  const update: UpdateClientRequestBody = {};

  if (body.fullName !== initial.fullName) update.fullName = body.fullName;
  if (body.email !== initial.email) update.email = body.email;
  if (body.phone !== initial.phone) update.phone = body.phone;
  if (body.fullAddress !== initial.fullAddress) {
    update.fullAddress = body.fullAddress;
  }

  const isNewType = body.clientType !== initial.clientType;
  if (isNewType) update.clientType = body.clientType;

  // NOTE: becoming an individual clears the business details on the server, so none are sent
  if (body.clientType === "business") {
    if (
      isNewType ||
      body.registeredBusinessName !== initial.registeredBusinessName
    ) {
      update.registeredBusinessName = body.registeredBusinessName;
    }
    // null clears a value that was removed
    if (
      (body.companyNumber ?? "") !== (isNewType ? "" : initial.companyNumber)
    ) {
      update.companyNumber = body.companyNumber ?? null;
    }
    if ((body.vatNumber ?? "") !== (isNewType ? "" : initial.vatNumber)) {
      update.vatNumber = body.vatNumber ?? null;
    }
  }

  // NOTE: the source is replaced as a whole, so a description left out is cleared
  const isNewSource =
    body.source.type !== initial.sourceType ||
    (body.source.platformName ?? "") !== initial.sourcePlatformName ||
    (body.source.platformReference ?? "") !== initial.sourcePlatformReference ||
    (body.source.description ?? "") !== initial.sourceDescription;
  if (isNewSource) update.source = body.source;

  const isSameCompanies =
    body.companyIds.length === initial.companyIds.length &&
    body.companyIds.every((id) => initial.companyIds.includes(id));
  if (!isSameCompanies) update.companyIds = body.companyIds;

  if (body.status !== initial.status) update.status = body.status;
  // null clears notes that were removed
  if ((body.notes ?? "") !== initial.notes) update.notes = body.notes ?? null;

  return update;
};

// Form to create or edit a client
// CMP
const ClientFormDialog = ({ open, onClose, client }: ClientFormDialogProps) => {
  // VARS
  const isEditing = client !== undefined;
  // NOTE: taken once, so a list loaded again while the form is open does not change what counts as edited
  const [initialValues] = useState(() =>
    client ? getFormValues(client) : CLIENT_FORM_DEFAULT_VALUES,
  );
  const [initialCompanies] = useState(() =>
    client?.companyDetails.map(({ _id: id, registeredBusinessName }) => ({
      value: id,
      label: registeredBusinessName,
    })),
  );
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClientValues, unknown, CreateClientRequestBody>({
    resolver: zodResolver(CLIENT_SCHEMA),
    defaultValues: initialValues,
  });

  const isBusiness = useWatch({ control, name: "clientType" }) === "business";
  const isPlatform = useWatch({ control, name: "sourceType" }) === "platform";

  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);
  const companies = useGetCompanies(
    {
      page: companyPage,
      limit: COMPANIES_PER_PAGE,
      search: companySearch || undefined,
    },
    { enabled: open },
  );
  const companyOptions =
    companies.data?.data.companies.map(
      ({ _id: id, registeredBusinessName }) => ({
        value: id,
        label: registeredBusinessName,
      }),
    ) ?? [];

  const { mutate: createClient, isPending: isCreating } = useCreateClient();
  const { mutate: updateClient, isPending: isUpdating } = useUpdateClient();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleCompanySearch = (value: string) => {
    setCompanySearch(value);
    // A new search starts again from the first page
    setCompanyPage(1);
  };

  const handleClose = () => {
    reset();
    handleCompanySearch("");
    onClose();
  };

  const handleValidSubmit = (body: CreateClientRequestBody) => {
    if (!client) {
      createClient(body, { onSuccess: handleClose });
      return;
    }

    const update = getUpdateBody(body, initialValues);
    // The API rejects an update with nothing in it
    if (Object.keys(update).length === 0) {
      handleClose();
      return;
    }

    updateClient(
      { clientId: client._id, body: update },
      { onSuccess: handleClose },
    );
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      title={isEditing ? "Edit client" : "Add client"}
      description={
        isEditing ? "Update client details." : "Create a new client record."
      }
      icon={isEditing ? PencilLine : UserPlus}
      onSubmit={handleSubmit(handleValidSubmit)}
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isSaving}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Create client"}
        </AppButton>
      }
    >
      <FormSection number={1} title="Personal details">
        <div className="flex flex-col gap-4">
          <FormInputField
            control={control}
            name="fullName"
            label="Full name"
            placeholder="e.g. Jane Smith"
            error={errors.fullName?.message}
          />

          <FormInputField
            control={control}
            name="email"
            label="Email"
            type="email"
            placeholder="e.g. jane@smithproperty.example"
            error={errors.email?.message}
          />

          <FormInputField
            control={control}
            name="phone"
            label="Phone"
            type="tel"
            placeholder="e.g. +44 113 123 4567"
            error={errors.phone?.message}
          />

          <FormTextareaField
            control={control}
            name="fullAddress"
            label="Full address"
            rows={3}
            placeholder="e.g. Unit 4 Valley Road, Leeds, LS1 4DY"
            error={errors.fullAddress?.message}
          />
        </div>
      </FormSection>

      <FormSection number={2} title="Client type">
        <div className="flex flex-col gap-4">
          <FormSelectField
            control={control}
            name="clientType"
            label="Client type"
            options={CLIENT_TYPE_OPTIONS}
            error={errors.clientType?.message}
          />

          {isBusiness && (
            <>
              <FormInputField
                control={control}
                name="registeredBusinessName"
                label="Registered business name"
                placeholder="e.g. Smith Property Ltd"
                error={errors.registeredBusinessName?.message}
              />

              <FormInputField
                control={control}
                name="companyNumber"
                label="Company number (optional)"
                placeholder="e.g. 12345678"
                error={errors.companyNumber?.message}
              />

              <FormInputField
                control={control}
                name="vatNumber"
                label="VAT number (optional)"
                placeholder="e.g. GB 123 4567 89"
                error={errors.vatNumber?.message}
              />
            </>
          )}
        </div>
      </FormSection>

      <FormSection number={3} title="Source">
        <div className="flex flex-col gap-4">
          <FormSelectField
            control={control}
            name="sourceType"
            label="Source type"
            options={CLIENT_SOURCE_TYPE_OPTIONS}
            error={errors.sourceType?.message}
          />

          {isPlatform && (
            <>
              <FormInputField
                control={control}
                name="sourcePlatformName"
                label="Source platform name"
                placeholder="e.g. Connect"
                error={errors.sourcePlatformName?.message}
              />

              <FormInputField
                control={control}
                name="sourcePlatformReference"
                label="Source platform reference"
                placeholder="e.g. LBS-48213"
                error={errors.sourcePlatformReference?.message}
              />
            </>
          )}

          <FormTextareaField
            control={control}
            name="sourceDescription"
            label="Source description (optional)"
            rows={3}
            error={errors.sourceDescription?.message}
          />
        </div>
      </FormSection>

      <FormSection number={4} title="Other details">
        <div className="flex flex-col gap-4">
          <FormSearchSelect
            isMultiple
            control={control}
            name="companyIds"
            label="Companies"
            placeholder="Choose the companies"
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
            error={errors.companyIds?.message}
          />

          <FormSelectField
            control={control}
            name="status"
            label="Status"
            options={CLIENT_STATUS_OPTIONS}
            error={errors.status?.message}
          />

          <FormTextareaField
            control={control}
            name="notes"
            label="Notes (optional)"
            rows={3}
            error={errors.notes?.message}
          />
        </div>
      </FormSection>
    </AppDialog>
  );
};

export default ClientFormDialog;

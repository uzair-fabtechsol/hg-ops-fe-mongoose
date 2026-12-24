// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, PencilLine } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSearchSelect from "@/components/common/FormSearchSelect";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  CONTRACT_CLIENT_SOURCE_TYPE,
  CONTRACT_FORM_DEFAULT_VALUES,
  CONTRACT_SCHEMA,
  CONTRACT_STATUS_OPTIONS,
} from "@/constants/contract";
import { SOR_LINES_PER_PAGE } from "@/constants/sorLine";
import { COMPANIES_PER_PAGE } from "@/constants/user";
import { useGetClients } from "@/hooks/clientHooks";
import { useCreateContract, useUpdateContract } from "@/hooks/useContractHook";
import { useGetCompanies } from "@/hooks/useCompanyHook";
import { useGetSorLines } from "@/hooks/useSorLineHook";
import type {
  Contract,
  CreateContractRequestBody,
  UpdateContractRequestBody,
} from "@/response-types/contractResponseType";
import type { ContractDialogProps, ContractValues } from "@/types/admin";

// HELPER FUNCTIONS
// The SOR lines the contract was copied from. A copy whose SOR line no longer exists has no ID.
const getSorLineIds = ({ sorLines }: Contract) =>
  sorLines.flatMap(({ sorLineDetails }) => sorLineDetails?._id ?? []);

const getFormValues = (contract: Contract): ContractValues => ({
  title: contract.title,
  reference: contract.reference,
  description: contract.description,
  companyId: contract.companyDetails?._id ?? "",
  clientId: contract.clientDetails?._id ?? "",
  // NOTE: the API sends 00:00 UTC of the day, and a date input takes YYYY-MM-DD
  startDate: contract.startDate.slice(0, 10),
  endDate: contract.endDate.slice(0, 10),
  status: contract.status,
  sorLineIds: getSorLineIds(contract),
});

// Only what changed is sent. The SOR lines are sent as the full list, and only when the list changed.
const getUpdateBody = (
  body: CreateContractRequestBody,
  contract: Contract,
): UpdateContractRequestBody => {
  const current = getFormValues(contract);
  const update: UpdateContractRequestBody = {};

  if (body.title !== current.title) update.title = body.title;
  if (body.reference !== current.reference) update.reference = body.reference;
  if (body.description !== current.description) {
    update.description = body.description;
  }
  if (body.companyId !== current.companyId) update.companyId = body.companyId;
  if (body.clientId !== current.clientId) update.clientId = body.clientId;
  if (body.startDate !== current.startDate) update.startDate = body.startDate;
  if (body.endDate !== current.endDate) update.endDate = body.endDate;
  if (body.status !== current.status) update.status = body.status;
  if (
    body.sorLineIds.length !== current.sorLineIds.length ||
    body.sorLineIds.some((id) => !current.sorLineIds.includes(id))
  ) {
    update.sorLineIds = body.sorLineIds;
  }

  return update;
};

// Form to add a contract or edit one
// NOTE: mount it only while it is open, so it always starts from the contract's current details
// CMP
const ContractDialog = ({ open, onClose, contract }: ContractDialogProps) => {
  // VARS
  const isEditing = contract !== undefined;
  // NOTE: changing the list would remove these copies, because they have no ID to send
  const hasOrphanedSorLines = contract?.sorLines.some(
    ({ sorLineDetails }) => !sorLineDetails,
  );
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ContractValues, unknown, CreateContractRequestBody>({
    resolver: zodResolver(CONTRACT_SCHEMA),
    defaultValues: contract
      ? getFormValues(contract)
      : CONTRACT_FORM_DEFAULT_VALUES,
  });
  const companyId = useWatch({ control, name: "companyId" });

  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);
  const companies = useGetCompanies({
    page: companyPage,
    limit: COMPANIES_PER_PAGE,
    search: companySearch || undefined,
  });
  const companyOptions =
    companies.data?.data.companies.map(
      ({ _id: id, registeredBusinessName }) => ({
        value: id,
        label: registeredBusinessName,
      }),
    ) ?? [];

  // NOTE: a contract's client must be linked to its company, so they are listed once the company is chosen
  const [clientSearch, setClientSearch] = useState("");
  const [clientPage, setClientPage] = useState(1);
  const clients = useGetClients(
    {
      page: clientPage,
      limit: COMPANIES_PER_PAGE,
      search: clientSearch || undefined,
      sourceType: CONTRACT_CLIENT_SOURCE_TYPE,
      companyId,
    },
    { enabled: Boolean(companyId) },
  );
  const clientOptions =
    clients.data?.data.clients.map(({ _id: id, fullName }) => ({
      value: id,
      label: fullName,
    })) ?? [];

  // NOTE: a contract takes only the SOR lines of its company, so they are listed once the company is chosen
  const [sorLineSearch, setSorLineSearch] = useState("");
  const [sorLinePage, setSorLinePage] = useState(1);
  const sorLines = useGetSorLines(
    {
      page: sorLinePage,
      limit: SOR_LINES_PER_PAGE,
      search: sorLineSearch || undefined,
      companyId,
    },
    { enabled: Boolean(companyId) },
  );
  const sorLineOptions =
    sorLines.data?.data.sorLines.map(({ _id: id, code, description }) => ({
      value: id,
      label: `${code} · ${description}`,
    })) ?? [];

  // The chosen values are named even when the current page does not list them
  const initialCompanies = contract?.companyDetails
    ? [
        {
          value: contract.companyDetails._id,
          label: contract.companyDetails.registeredBusinessName,
        },
      ]
    : [];
  const initialClients = contract?.clientDetails
    ? [
        {
          value: contract.clientDetails._id,
          label: contract.clientDetails.fullName,
        },
      ]
    : [];
  const initialSorLines =
    contract?.sorLines.flatMap(({ code, description, sorLineDetails }) =>
      sorLineDetails
        ? { value: sorLineDetails._id, label: `${code} · ${description}` }
        : [],
    ) ?? [];

  const { mutate: createContract, isPending: isCreating } = useCreateContract();
  const { mutate: updateContract, isPending: isUpdating } = useUpdateContract();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  // A new search starts again from the first page
  const handleCompanySearch = (value: string) => {
    setCompanySearch(value);
    setCompanyPage(1);
  };

  const handleClientSearch = (value: string) => {
    setClientSearch(value);
    setClientPage(1);
  };

  const handleSorLineSearch = (value: string) => {
    setSorLineSearch(value);
    setSorLinePage(1);
  };

  // The chosen client and SOR lines belong to the old company, so they are cleared
  const handleCompanyChange = () => {
    setValue("clientId", "");
    handleClientSearch("");
    setValue("sorLineIds", []);
    handleSorLineSearch("");
  };

  const handleValidSubmit = (body: CreateContractRequestBody) => {
    if (!contract) {
      createContract(body, { onSuccess: onClose });
      return;
    }

    const update = getUpdateBody(body, contract);
    // The API rejects an update with nothing in it
    if (Object.keys(update).length === 0) {
      onClose();
      return;
    }

    updateContract(
      { contractId: contract._id, body: update },
      { onSuccess: onClose },
    );
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={isEditing ? PencilLine : FileText}
      title={isEditing ? "Edit contract" : "Add contract"}
      description={
        isEditing ? "Update this contract." : "Create a new contract."
      }
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Add contract"}
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="title"
        label="Title"
        placeholder="e.g. Miller roofing 2027"
        error={errors.title?.message}
      />

      <FormInputField
        control={control}
        name="reference"
        label="Contract reference"
        placeholder="e.g. CT-001"
        error={errors.reference?.message}
      />

      <FormTextareaField
        control={control}
        name="description"
        label="Description"
        rows={3}
        placeholder="e.g. Roof repairs for 2026"
        error={errors.description?.message}
      />

      <FormSearchSelect
        control={control}
        name="companyId"
        label="Company"
        placeholder="Choose the company"
        searchPlaceholder="Search companies"
        options={companyOptions}
        initialOptions={initialCompanies}
        onChange={handleCompanyChange}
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

      <FormSearchSelect
        control={control}
        name="clientId"
        label="Client"
        placeholder={
          companyId ? "Choose the platform client" : "Choose the company first"
        }
        searchPlaceholder="Search platform clients"
        options={clientOptions}
        initialOptions={initialClients}
        onSearchChange={handleClientSearch}
        page={clientPage}
        pageCount={clients.data?.data.pagination.totalPages ?? 1}
        totalCount={clients.data?.data.pagination.totalDocuments ?? 0}
        onPageChange={setClientPage}
        isLoading={clients.isFetching}
        emptyText={
          !companyId
            ? "Choose the company first"
            : clients.isError
              ? "The clients could not be loaded"
              : "No platform clients found for this company"
        }
        error={errors.clientId?.message}
      />

      <FormInputField
        control={control}
        name="startDate"
        label="Start date"
        type="date"
        error={errors.startDate?.message}
      />

      <FormInputField
        control={control}
        name="endDate"
        label="End date"
        type="date"
        error={errors.endDate?.message}
      />

      {hasOrphanedSorLines && (
        <AppAlert
          variant="warning"
          title="Some SOR lines no longer exist"
          description="Changing the SOR line selection removes them from this contract."
        />
      )}

      <FormSearchSelect
        isMultiple
        control={control}
        name="sorLineIds"
        label="SOR lines"
        placeholder={
          companyId ? "Choose the SOR lines" : "Choose the company first"
        }
        searchPlaceholder="Search SOR lines"
        options={sorLineOptions}
        initialOptions={initialSorLines}
        onSearchChange={handleSorLineSearch}
        page={sorLinePage}
        pageCount={sorLines.data?.data.pagination.totalPages ?? 1}
        totalCount={sorLines.data?.data.pagination.totalDocuments ?? 0}
        onPageChange={setSorLinePage}
        isLoading={sorLines.isFetching}
        emptyText={
          !companyId
            ? "Choose the company first"
            : sorLines.isError
              ? "The SOR lines could not be loaded"
              : "No SOR lines found for this company"
        }
        error={errors.sorLineIds?.message}
      />

      <FormSelectField
        control={control}
        name="status"
        label="Status"
        options={CONTRACT_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default ContractDialog;

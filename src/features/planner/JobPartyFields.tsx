// IMPORTS
import { useState } from "react";
import { useWatch } from "react-hook-form";

import FormSearchSelect from "@/components/common/FormSearchSelect";
import { CONTRACTS_PER_PAGE } from "@/constants/contract";
import { COMPANIES_PER_PAGE } from "@/constants/user";
import { useGetClients } from "@/hooks/clientHooks";
import { useGetCompanies } from "@/hooks/useCompanyHook";
import { useGetContracts } from "@/hooks/useContractHook";
import type { Contract } from "@/response-types/contractResponseType";
import type { ContractRef, JobPartyFieldsProps } from "@/types/planner";

import ClientDetailsDialog from "./ClientDetailsDialog";
import CompanyDetailsDialog from "./CompanyDetailsDialog";
import ContractDetailsDialog from "./ContractDetailsDialog";
import RecordDetailsButton from "./RecordDetailsButton";

// HELPER FUNCTIONS
const toContractRef = ({
  _id: id,
  reference,
  companyDetails,
  clientDetails,
}: Contract): ContractRef => ({
  _id: id,
  reference,
  companyId: companyDetails?._id ?? "",
  clientId: clientDetails?._id ?? "",
});

// The company, client and contract dropdowns of a job form
// NOTE: pass the job while editing, so its chosen records are named
// CMP
const JobPartyFields = ({
  control,
  setValue,
  errors,
  isConnect,
  job,
  companyType,
}: JobPartyFieldsProps) => {
  // VARS
  const companyId = useWatch({ control, name: "companyId" });
  const clientId = useWatch({ control, name: "clientId" });
  const contractId = useWatch({ control, name: "contractId" });

  // NOTE: kept, as another search or page may no longer list the chosen contract
  const [chosenContract, setChosenContract] = useState<ContractRef | undefined>(
    job?.contractDetails ?? undefined,
  );
  // A contract whose field was cleared or changed is no longer the chosen one
  const contract =
    chosenContract?._id === contractId ? chosenContract : undefined;

  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);
  const companies = useGetCompanies({
    page: companyPage,
    limit: COMPANIES_PER_PAGE,
    search: companySearch || undefined,
    status: "active",
    type: companyType,
  });
  const companyOptions =
    companies.data?.data.companies.map(
      ({ _id: id, registeredBusinessName }) => ({
        value: id,
        label: registeredBusinessName,
      }),
    ) ?? [];

  const [clientSearch, setClientSearch] = useState("");
  const [clientPage, setClientPage] = useState(1);
  // NOTE: only the clients of the chosen company, so they are listed once it is chosen
  const clients = useGetClients(
    {
      page: clientPage,
      limit: COMPANIES_PER_PAGE,
      search: clientSearch || undefined,
      status: "active",
      companyId,
    },
    { enabled: Boolean(companyId) },
  );
  // NOTE: the last list stays while the next one loads, so another company's clients are left out
  const clientOptions =
    clients.data?.data.clients
      .filter(({ companyDetails }) =>
        companyDetails.some(({ _id: id }) => id === companyId),
      )
      .map(({ _id: id, fullName }) => ({ value: id, label: fullName })) ?? [];

  // NOTE: a contract must be for the chosen client and company, so it is listed once both are chosen
  const hasContractParties = Boolean(companyId && clientId);
  const [contractSearch, setContractSearch] = useState("");
  const [contractPage, setContractPage] = useState(1);
  const contracts = useGetContracts(
    {
      page: contractPage,
      limit: CONTRACTS_PER_PAGE,
      search: contractSearch || undefined,
      status: "active",
      companyId,
      clientId,
    },
    { enabled: isConnect && hasContractParties },
  );
  // NOTE: the last list stays while the next one loads, so another company's or client's contracts are left out
  const contractOptions =
    contracts.data?.data.contracts
      .filter(
        ({ companyDetails, clientDetails }) =>
          companyDetails?._id === companyId && clientDetails?._id === clientId,
      )
      .map(({ _id: id, reference, title }) => ({
        value: id,
        label: `${reference} · ${title}`,
      })) ?? [];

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

  const handleContractSearch = (value: string) => {
    setContractSearch(value);
    setContractPage(1);
  };

  // The chosen contract belongs to the old company or client, so it is cleared
  const handleClientChange = () => {
    setValue("contractId", "");
    handleContractSearch("");
  };

  // The chosen client may not belong to the new company, so it is cleared too
  const handleCompanyChange = () => {
    setValue("clientId", "");
    handleClientSearch("");
    handleClientChange();
  };

  const handleContractChange = (id: string) => {
    const chosen = contracts.data?.data.contracts.find(
      (item) => item._id === id,
    );

    setChosenContract(chosen && toContractRef(chosen));

    // NOTE: a Connect job's reference starts as its contract's reference, and stays editable
    if (chosen) {
      setValue("connectReference", chosen.reference, { shouldValidate: true });
    }
  };

  // JSX
  return (
    <>
      <FormSearchSelect
        initialOptions={
          job?.companyDetails
            ? [
                {
                  value: job.companyDetails._id,
                  label: job.companyDetails.registeredBusinessName,
                },
              ]
            : []
        }
        control={control}
        name="companyId"
        label="Company"
        placeholder="Choose the company"
        searchPlaceholder="Search companies"
        options={companyOptions}
        onChange={handleCompanyChange}
        action={
          <RecordDetailsButton
            label="company"
            isDisabled={!companyId}
            renderDialog={(onClose) => (
              <CompanyDetailsDialog recordId={companyId} onClose={onClose} />
            )}
          />
        }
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
        initialOptions={
          job?.clientDetails
            ? [
                {
                  value: job.clientDetails._id,
                  label: job.clientDetails.fullName,
                },
              ]
            : []
        }
        control={control}
        name="clientId"
        label="Client"
        placeholder={
          companyId ? "Choose the client" : "Choose the company first"
        }
        searchPlaceholder="Search clients"
        options={clientOptions}
        onChange={handleClientChange}
        action={
          <RecordDetailsButton
            label="client"
            isDisabled={!clientId}
            renderDialog={(onClose) => (
              <ClientDetailsDialog recordId={clientId} onClose={onClose} />
            )}
          />
        }
        onSearchChange={handleClientSearch}
        page={clientPage}
        pageCount={clients.data?.data.pagination.totalPages ?? 1}
        totalCount={clients.data?.data.pagination.totalDocuments ?? 0}
        onPageChange={setClientPage}
        isLoading={clients.isFetching}
        emptyText={
          clients.isError
            ? "The clients could not be loaded"
            : companyId
              ? "No clients found for this company"
              : "Choose the company first"
        }
        error={errors.clientId?.message}
      />

      {isConnect && (
        <FormSearchSelect
          initialOptions={
            job?.contractDetails
              ? [
                  {
                    value: job.contractDetails._id,
                    label: `${job.contractDetails.reference} · ${job.contractDetails.title}`,
                  },
                ]
              : []
          }
          control={control}
          name="contractId"
          label="Contract"
          placeholder={
            hasContractParties
              ? "Choose the contract"
              : "Choose the company and client first"
          }
          searchPlaceholder="Search contracts"
          options={contractOptions}
          onChange={handleContractChange}
          action={
            <RecordDetailsButton
              label="contract"
              isDisabled={!contract}
              renderDialog={(onClose) =>
                contract && (
                  <ContractDetailsDialog
                    contract={contract}
                    onClose={onClose}
                  />
                )
              }
            />
          }
          onSearchChange={handleContractSearch}
          page={contractPage}
          pageCount={contracts.data?.data.pagination.totalPages ?? 1}
          totalCount={contracts.data?.data.pagination.totalDocuments ?? 0}
          onPageChange={setContractPage}
          isLoading={contracts.isFetching}
          emptyText={
            contracts.isError
              ? "The contracts could not be loaded"
              : hasContractParties
                ? "No contracts found"
                : "Choose the company and client first"
          }
          error={errors.contractId?.message}
        />
      )}
    </>
  );
};

export default JobPartyFields;

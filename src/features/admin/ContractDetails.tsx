// IMPORTS
import { FileText, House, List, UserRound } from "lucide-react";
import { useParams } from "react-router";

import AppAlert from "@/components/common/AppAlert";
import AppPageLoader from "@/components/common/AppPageLoader";
import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { SOR_LINE_UNIT_OPTIONS } from "@/constants/sorLine";
import { useGetContractDetails } from "@/hooks/useContractHook";
import type { ContractSorLine } from "@/response-types/contractResponseType";
import type { AppTableColumn } from "@/types/ui";
import {
  formatDate,
  formatExactMoney,
  formatUtcDate,
  penceToPounds,
} from "@/utils/format";

// HELPER FUNCTIONS
const getUnitLabel = (unit: ContractSorLine["unit"]) =>
  SOR_LINE_UNIT_OPTIONS.find(({ value }) => value === unit)?.label ?? unit;

// Everything about the contract whose ID is in the address
// CMP
const ContractDetails = () => {
  // VARS
  const { id = "" } = useParams();
  const { data, isPending } = useGetContractDetails(id);
  const contract = data?.data.contract;

  // FUNCTIONS
  const sorLineColumns: AppTableColumn<ContractSorLine>[] = [
    { key: "code", label: "Code" },
    { key: "description", label: "Description" },
    {
      key: "unit",
      label: "Unit",
      render: ({ unit }) => getUnitLabel(unit),
    },
    {
      key: "rateInPence",
      label: "Rate",
      render: ({ rateInPence }) => formatExactMoney(penceToPounds(rateInPence)),
    },
  ];

  // JSX
  if (isPending) return <AppPageLoader />;

  if (!contract) {
    return (
      <PageFlexCol backButton>
        <AppAlert variant="danger" title="The contract could not be loaded" />
      </PageFlexCol>
    );
  }

  const { clientDetails, companyDetails, sorLines, status } = contract;

  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading={contract.title}
        pageDescription={contract.description}
        pageHeaderRightSection={
          <StatusBadge
            label={status === "active" ? "Active" : "Inactive"}
            tone={status === "active" ? "success" : "neutral"}
          />
        }
      />

      <div className="flex flex-col gap-4">
        <CardGrid columns={3}>
          <SectionCard title="Contract details" icon={FileText}>
            <KeyValueList
              items={[
                { label: "Code", value: contract.code },
                { label: "Reference", value: contract.reference },
                {
                  label: "Start date",
                  value: formatUtcDate(contract.startDate),
                },
                { label: "End date", value: formatUtcDate(contract.endDate) },
                { label: "SOR lines", value: sorLines.length },
                { label: "Created", value: formatDate(contract.createdAt) },
                {
                  label: "Last updated",
                  value: formatDate(contract.updatedAt),
                },
              ]}
            />
          </SectionCard>

          {/* NOTE: the API sends null when the linked record no longer exists */}
          {clientDetails && (
            <SectionCard title="Client" icon={UserRound}>
              <KeyValueList
                items={[
                  { label: "Name", value: clientDetails.fullName },
                  {
                    label: "Business name",
                    value: clientDetails.registeredBusinessName ?? "–",
                  },
                  { label: "Email", value: clientDetails.email },
                  { label: "Phone", value: clientDetails.phone },
                  { label: "Address", value: clientDetails.fullAddress },
                ]}
              />
            </SectionCard>
          )}

          {companyDetails && (
            <SectionCard title="Company" icon={House}>
              <KeyValueList
                items={[
                  {
                    label: "Name",
                    value: companyDetails.registeredBusinessName,
                  },
                  {
                    label: "Company number",
                    value: companyDetails.companyNumber ?? "–",
                  },
                  {
                    label: "VAT number",
                    value: companyDetails.vatNumber ?? "–",
                  },
                  { label: "Email", value: companyDetails.email },
                  { label: "Phone", value: companyDetails.phone ?? "–" },
                  { label: "Address", value: companyDetails.fullAddress },
                ]}
              />
            </SectionCard>
          )}
        </CardGrid>

        <SectionCard title={`SOR lines (${sorLines.length})`} icon={List}>
          <AppTable columns={sorLineColumns} data={sorLines} hasPages />
        </SectionCard>
      </div>
    </PageFlexCol>
  );
};

export default ContractDetails;

// IMPORTS
import { EMPTY_VALUE } from "@/constants/ui";
import type { Client } from "@/response-types/clientResponseType";
import type { Company } from "@/response-types/companyResponseType";
import type { Contract } from "@/response-types/contractResponseType";
import type { PriorityRule } from "@/response-types/priorityRuleResponseType";
import type { RecordDetails } from "@/types/planner";
import {
  camelToTitleCase,
  formatDate,
  formatExactMoney,
  formatUtcDate,
  penceToPounds,
} from "@/utils/format";

// What the details dialog of each record of the job form shows

// HELPER FUNCTIONS
const getDateItems = ({
  createdAt,
  updatedAt,
}: {
  createdAt: string;
  updatedAt: string;
}) => [
  { label: "Created", value: formatDate(createdAt) },
  { label: "Updated", value: formatDate(updatedAt) },
];

export const getCompanyItems = (company: Omit<Company, "type">) => [
  { label: "Company number", value: company.companyNumber ?? EMPTY_VALUE },
  { label: "VAT number", value: company.vatNumber ?? EMPTY_VALUE },
  { label: "Email", value: company.email },
  { label: "Phone", value: company.phone ?? EMPTY_VALUE },
  { label: "Address", value: company.fullAddress },
  { label: "Status", value: camelToTitleCase(company.status) },
  ...getDateItems(company),
];

export const getClientItems = (client: Omit<Client, "companyDetails">) => [
  { label: "Client type", value: camelToTitleCase(client.clientType) },
  {
    label: "Business name",
    value: client.registeredBusinessName ?? EMPTY_VALUE,
  },
  { label: "Company number", value: client.companyNumber ?? EMPTY_VALUE },
  { label: "VAT number", value: client.vatNumber ?? EMPTY_VALUE },
  { label: "Email", value: client.email },
  { label: "Phone", value: client.phone },
  { label: "Address", value: client.fullAddress },
  { label: "Source", value: camelToTitleCase(client.source.type) },
  { label: "Platform", value: client.source.platformName ?? EMPTY_VALUE },
  {
    label: "Platform reference",
    value: client.source.platformReference ?? EMPTY_VALUE,
  },
  {
    label: "Source description",
    value: client.source.description ?? EMPTY_VALUE,
  },
  { label: "Status", value: camelToTitleCase(client.status) },
  { label: "Notes", value: client.notes ?? EMPTY_VALUE },
  ...getDateItems(client),
];

// FUNCTION
export const getCompanyRecord = (company: Company): RecordDetails => ({
  title: company.registeredBusinessName,
  sections: [{ heading: "Company details", items: getCompanyItems(company) }],
});

// FUNCTION
export const getClientRecord = (client: Client): RecordDetails => ({
  title: client.fullName,
  sections: [
    { heading: "Client details", items: getClientItems(client) },
    ...client.companyDetails.map((company) => ({
      heading: `Company: ${company.registeredBusinessName}`,
      items: getCompanyItems(company),
    })),
  ],
});

// FUNCTION
export const getContractRecord = (contract: Contract): RecordDetails => ({
  title: contract.title,
  sections: [
    {
      heading: "Contract details",
      items: [
        { label: "Code", value: contract.code },
        { label: "Reference", value: contract.reference },
        { label: "Description", value: contract.description },
        { label: "Start date", value: formatUtcDate(contract.startDate) },
        { label: "End date", value: formatUtcDate(contract.endDate) },
        { label: "Status", value: camelToTitleCase(contract.status) },
        ...getDateItems(contract),
      ],
    },
    // NOTE: the API sends null when a linked record no longer exists, so its section is left out
    ...(contract.companyDetails
      ? [
          {
            heading: `Company: ${contract.companyDetails.registeredBusinessName}`,
            items: getCompanyItems(contract.companyDetails),
          },
        ]
      : []),
    ...(contract.clientDetails
      ? [
          {
            heading: `Client: ${contract.clientDetails.fullName}`,
            items: getClientItems(contract.clientDetails),
          },
        ]
      : []),
    ...contract.sorLines.map((line) => ({
      heading: `SOR line: ${line.code}`,
      items: [
        { label: "Description", value: line.description },
        { label: "Unit", value: line.unit },
        {
          label: "Contract rate",
          value: formatExactMoney(penceToPounds(line.rateInPence)),
        },
        {
          label: "Current SOR rate",
          value: line.sorLineDetails
            ? formatExactMoney(penceToPounds(line.sorLineDetails.rateInPence))
            : EMPTY_VALUE,
        },
      ],
    })),
  ],
});

// FUNCTION
export const getPriorityRuleRecord = (rule: PriorityRule): RecordDetails => ({
  title: rule.title,
  sections: [
    {
      heading: "Priority rule details",
      items: [
        { label: "Description", value: rule.description },
        { label: "Target days", value: rule.targetDays },
        ...getDateItems(rule),
      ],
    },
  ],
});

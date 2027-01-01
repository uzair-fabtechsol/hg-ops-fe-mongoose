// IMPORTS
import { EMPTY_VALUE } from "@/constants/ui";
import type { ReportJobSectionsProps } from "@/types/visitReport";
import { camelToTitleCase, formatDate } from "@/utils/format";
import { dateOrEmpty, orEmpty } from "@/utils/reportFormat";

import ReportFields from "./ReportFields";
import ReportSection from "./ReportSection";

// The job of a visit, with its client, company and contract
// CMP
const ReportJobSections = ({ visit, job }: ReportJobSectionsProps) => {
  // VARS
  const company = job?.companyDetails;
  const client = job?.clientDetails;
  const contract = job?.contractDetails;

  // FUNCTIONS

  // JSX
  return (
    <>
      <ReportSection title="Job" keepTogether>
        <ReportFields
          fields={[
            {
              label: "Job title",
              value: orEmpty(job?.title ?? visit.jobDetails?.title),
            },
            {
              label: "Job code",
              value: orEmpty(job?.code ?? visit.jobDetails?.code),
            },
            {
              label: "Status",
              value: job ? camelToTitleCase(job.status) : EMPTY_VALUE,
            },
            {
              label: "Job type",
              value: job ? camelToTitleCase(job.jobType) : EMPTY_VALUE,
            },
            {
              label: "Source",
              value: job ? camelToTitleCase(job.source) : EMPTY_VALUE,
            },
            {
              label: "Connect reference",
              value: orEmpty(job?.connectReference),
            },
            {
              label: "Address",
              value: orEmpty(job?.address ?? visit.jobDetails?.address),
            },
            {
              label: "Location",
              value: job
                ? `${job.location.lat}, ${job.location.lng}`
                : EMPTY_VALUE,
            },
            {
              label: "Priority",
              value: orEmpty(job?.priorityRuleDetails?.title),
            },
            {
              label: "Client due date",
              value: dateOrEmpty(job?.clientDueDate),
            },
            {
              label: "Planned due date",
              value: dateOrEmpty(job?.plannedDueDate),
            },
          ]}
        />
      </ReportSection>

      <ReportSection title="Client" keepTogether>
        <ReportFields
          fields={[
            { label: "Name", value: orEmpty(client?.fullName) },
            {
              label: "Business",
              value: orEmpty(client?.registeredBusinessName),
            },
            { label: "Email", value: orEmpty(client?.email) },
            { label: "Phone", value: orEmpty(client?.phone) },
            { label: "Address", value: orEmpty(client?.fullAddress) },
          ]}
        />
      </ReportSection>

      <ReportSection title="Company" keepTogether>
        <ReportFields
          fields={[
            {
              label: "Name",
              value: orEmpty(company?.registeredBusinessName),
            },
            {
              label: "Company number",
              value: orEmpty(company?.companyNumber),
            },
            { label: "VAT number", value: orEmpty(company?.vatNumber) },
            { label: "Email", value: orEmpty(company?.email) },
            { label: "Phone", value: orEmpty(company?.phone) },
            { label: "Address", value: orEmpty(company?.fullAddress) },
          ]}
        />
      </ReportSection>

      {contract && (
        <ReportSection title="Contract" keepTogether>
          <ReportFields
            fields={[
              { label: "Title", value: contract.title },
              { label: "Code", value: contract.code },
              { label: "Reference", value: contract.reference },
              { label: "Starts", value: formatDate(contract.startDate) },
              { label: "Ends", value: formatDate(contract.endDate) },
              { label: "Description", value: contract.description },
            ]}
          />
        </ReportSection>
      )}
    </>
  );
};

export default ReportJobSections;

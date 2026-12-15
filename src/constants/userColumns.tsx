// IMPORTS
import StatusBadge from "@/components/common/StatusBadge";
import { EMPTY_VALUE } from "@/constants/ui";
import type { UserWithCompany } from "@/response-types/userResponseType";
import type { AppTableColumn } from "@/types/ui";
import {
  camelToTitleCase,
  formatDate,
  formatExactMoney,
  penceToPounds,
} from "@/utils/format";

// NOTE: a column without render shows a dash when the API leaves the field out
export const USER_COLUMNS: AppTableColumn<UserWithCompany>[] = [
  {
    key: "fullName",
    label: "Full name",
    render: ({ fullName }) => <span className="font-semibold">{fullName}</span>,
  },
  { key: "email", label: "Email" },
  { key: "employeeId", label: "Employee ID" },
  {
    key: "accountStatus",
    label: "Account status",
    render: ({ accountStatus }) => (
      <StatusBadge
        label={camelToTitleCase(accountStatus)}
        tone={accountStatus === "active" ? "success" : "danger"}
      />
    ),
  },
  {
    key: "role",
    label: "Role",
    render: ({ role }) => camelToTitleCase(role),
  },

  {
    key: "companyName",
    label: "Company name",
    render: ({ companyDetails }) =>
      companyDetails?.registeredBusinessName ?? EMPTY_VALUE,
  },
  {
    key: "hourlyRateInPence",
    label: "Hourly rate",
    render: ({ hourlyRateInPence }) =>
      typeof hourlyRateInPence === "number"
        ? formatExactMoney(penceToPounds(hourlyRateInPence))
        : EMPTY_VALUE,
  },
  {
    key: "isInspector",
    label: "Inspector",
    render: ({ isInspector }) => (isInspector ? "Yes" : "No"),
  },

  {
    key: "createdAt",
    label: "Created",
    render: ({ createdAt }) => formatDate(createdAt),
  },
];

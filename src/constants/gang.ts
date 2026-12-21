// IMPORTS
import { z } from "zod";

import type { UserRole } from "@/response-types/userResponseType";
import { ALL_FILTER } from "@/constants/user";
import type { GangType } from "@/response-types/gangResponseType";
import type { GangValues } from "@/types/admin";
import type {
  GangCreationValues,
  GangStatusFilter,
  LeaderCoverOutput,
  LeaderCoverValues,
} from "@/types/gang";
import type { AppFilterItem } from "@/types/ui";
import { getUtcToday } from "@/utils/date";

// CONSTANTS
// Where each role opens a gang's details, followed by the gang ID
export const ADMIN_GANG_DETAILS_PATH = "/admin/gangs";
export const PLANNER_GANG_DETAILS_PATH = "/planner/gangs";

export const GANG_TYPE_OPTIONS: { value: GangType; label: string }[] = [
  { value: "roofing", label: "Roofing" },
  { value: "scaffolding", label: "Scaffolding" },
];

// NOTE: the API refuses a roofing planner any scaffolding gang (403), so the planner only sees roofing
export const PLANNER_GANG_TYPE_OPTIONS = GANG_TYPE_OPTIONS.filter(
  ({ value }) => value === "roofing",
);

export const GANG_CREATION_STEPS = [
  "Step one",
  "Step two",
  "Step three",
  "Step four",
];

export const LEADER_COVER_STEPS = ["Step one", "Step two", "Step three"];

// The fields of each step, in the order of the steps. "Next" checks only these.
export const LEADER_COVER_STEP_FIELDS: (keyof LeaderCoverValues)[][] = [
  ["coverStatus", "coverReason", "coverStartDate", "coverEndDate"],
  ["coverUserId"],
  [],
];

export const LEADER_COVER_STATUS_OPTIONS: {
  value: LeaderCoverValues["coverStatus"];
  label: string;
}[] = [
  { value: "present", label: "Present" },
  { value: "covered", label: "Covered" },
  { value: "uncovered", label: "Uncovered" },
];

// The same rules as the API. A present leader has no reason and no dates.
export const LEADER_COVER_SCHEMA = z
  .object({
    coverStatus: z.enum(["present", "covered", "uncovered"]),
    coverReason: z.string().trim(),
    // Dates as YYYY-MM-DD, which compare correctly as text
    coverStartDate: z.string(),
    coverEndDate: z.string(),
    coverUserId: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.coverStatus === "present") return;

    const today = getUtcToday();
    const addIssue = (path: keyof LeaderCoverValues, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    if (!values.coverReason)
      addIssue("coverReason", "Cover reason is required");

    if (!values.coverStartDate) {
      addIssue("coverStartDate", "Choose the cover start date");
    }

    if (!values.coverEndDate) return;

    if (values.coverEndDate <= values.coverStartDate) {
      addIssue("coverEndDate", "Choose a date after the start date");
    } else if (values.coverEndDate < today) {
      addIssue("coverEndDate", "Choose today or a later date");
    }
  })
  .transform(
    ({
      coverStatus,
      coverEndDate,
      coverUserId,
      ...absence
    }): LeaderCoverOutput =>
      coverStatus === "present"
        ? { coverStatus }
        : coverStatus === "covered"
          ? {
              coverStatus,
              coverUserId,
              ...absence,
              coverEndDate: coverEndDate || undefined,
            }
          : {
              coverStatus,
              ...absence,
              coverEndDate: coverEndDate || undefined,
            },
  );

// The fields of each step, in the order of the steps. "Next" checks only these.
export const GANG_CREATION_STEP_FIELDS: (keyof GangCreationValues)[][] = [
  ["gangCode", "type", "companyId", "status"],
  ["gangLeaderId"],
  ["gangMemberIds"],
  [],
];

export const GANG_CREATION_SCHEMA = z.object({
  gangCode: z.string().trim().min(1, "Gang code is required"),
  type: z.enum(["roofing", "scaffolding"]),
  companyId: z.string().min(1, "Choose the company"),
  status: z.enum(["active", "inactive"]),
  gangLeaderId: z.string().min(1, "Choose the gang leader"),
  // NOTE: how many are allowed depends on the gang setting, so the dialog checks that
  gangMemberIds: z.array(z.string()),
});

// The fields of a gang that can be changed after it is created
export const GANG_UPDATE_SCHEMA = GANG_CREATION_SCHEMA.pick({
  gangCode: true,
  status: true,
});

export const GANG_CREATION_DEFAULT_VALUES: GangCreationValues = {
  gangCode: "",
  type: "roofing",
  companyId: "",
  status: "active",
  gangLeaderId: "",
  gangMemberIds: [],
};

// The role that the leader and members of each gang type must have
export const GANG_OPERATIVE_ROLES: Record<
  GangCreationValues["type"],
  UserRole
> = {
  roofing: "roofingOperative",
  scaffolding: "scaffoldingOperative",
};

// Two rows of cards, so a step fits in the dialog
export const GANG_USERS_PER_PAGE = 6;

export const GANG_CREATION_STATUS_OPTIONS: {
  value: GangCreationValues["status"];
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const GANG_STATUS_FILTER_ITEMS: AppFilterItem<GangStatusFilter>[] = [
  { itemLabel: "All statuses", itemValue: ALL_FILTER },
  ...GANG_CREATION_STATUS_OPTIONS.map(({ label, value }) => ({
    itemLabel: label,
    itemValue: value,
  })),
];

export const GANGS_PER_PAGE = 9;

export const UNASSIGNED = "Unassigned";

export const GANG_COMPANY_OPTIONS = [
  { value: "Houston Group Roofing", label: "Houston Group Roofing" },
  { value: "HG Scaffolding Ltd", label: "HG Scaffolding Ltd" },
];

export const GANG_FORM_DEFAULT_VALUES: GangValues = {
  code: "",
  company: GANG_COMPANY_OPTIONS[0].value,
  leader: UNASSIGNED,
  pair: UNASSIGNED,
};

// Roofing gangs are named R1, R2 ... and scaffolding gangs S1, S2 ...
const GANG_CODE_RULES: Record<string, { pattern: RegExp; message: string }> = {
  "Houston Group Roofing": {
    pattern: /^R\d+$/,
    message: "Roofing gangs are named R1, R2 ... R7",
  },
  "HG Scaffolding Ltd": {
    pattern: /^S\d+$/,
    message: "Scaffolding gangs are named S1, S2, S3 ...",
  },
};

export const GANG_SCHEMA = z
  .object({
    code: z.string().trim().min(1, "Enter the gang code"),
    company: z.string().min(1, "Choose the company"),
    leader: z.string().min(1, "Choose the leader"),
    pair: z.string().min(1, "Choose the second member"),
  })
  .superRefine(({ code, company, leader, pair }, ctx) => {
    const rule = GANG_CODE_RULES[company];
    if (code && rule && !rule.pattern.test(code.toUpperCase())) {
      ctx.addIssue({ code: "custom", path: ["code"], message: rule.message });
    }
    if (leader !== UNASSIGNED && leader === pair) {
      ctx.addIssue({
        code: "custom",
        path: ["pair"],
        message: "The second member must be a different person",
      });
    }
  });

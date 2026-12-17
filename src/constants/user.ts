// IMPORTS
import { z } from "zod";

import { ROLES } from "@/constants/auth";
import type {
  CreateUserRequestBody,
  UpdateUserHourlyRateRequestBody,
  UpdateUserRequestBody,
  UserAccountStatus,
  UserHourlyRateChange,
  UserRole,
} from "@/response-types/userResponseType";
import type {
  AllFilter,
  UserStatusFilter,
  UserValues,
  HourlyRateValues,
} from "@/types/admin";
import type { RoleKind } from "@/types/auth";
import type { StatusTone, AppFilterItem } from "@/types/ui";
import { getUtcToday } from "@/utils/date";
import { camelToTitleCase } from "@/utils/format";

// CONSTANTS
// The order the roles are listed in every role dropdown
const USER_ROLE_ORDER: UserRole[] = [
  "administrator",
  "director",
  "roofingPlanner",
  "scaffOpsController",
  "accounts",
  "roofingOperative",
  "scaffoldingOperative",
  "wallboard",
  "opsLeaderPreSurveys",
];

// NOTE: the label is made from the backend role name, so it always uses the backend's words
export const USER_ROLE_OPTIONS = USER_ROLE_ORDER.map((role) => ({
  value: role,
  label: camelToTitleCase(role),
}));

// The only roles that can have an hourly rate, so the only ones listed on the "Operatives & hourly rates" tab
export const OPERATIVE_ROLES: UserRole[] = [
  "scaffoldingOperative",
  "roofingOperative",
];

// NOTE: the API lets only these roles be made an inspector
export const INSPECTOR_ROLES: UserRole[] = ["scaffoldingOperative"];

// The dot colour of each kind of rate change in the rate history
export const RATE_CHANGE_TONES: Record<
  UserHourlyRateChange["changeType"],
  StatusTone
> = {
  initial: "success",
  increased: "success",
  decreased: "danger",
};

// How each role signs in: office (email), pin (field roles), tablet (roofing gang tablet) or tv (wallboard)
export const USER_ROLE_KINDS = Object.fromEntries(
  ROLES.map(({ key, kind }) => [key, kind]),
) as Record<UserRole, RoleKind>;

// These roles belong to no company, so the API rejects a company ID for them
export const ROLES_WITHOUT_COMPANY: UserRole[] = [
  "administrator",
  "director",
  "accounts",
  "wallboard",
];

export const USER_ACCOUNT_STATUS_OPTIONS: {
  value: UserAccountStatus;
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const COMPANY_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

const MAX_HOURLY_RATE = 21_474_836.47;

// A rate typed in pounds, for example "19.99"
const RATE_IN_POUNDS_SCHEMA = z
  .string()
  .regex(/^\d+(\.\d{1,2})?$/, "Enter pounds with at most 2 decimal places")
  .transform(Number)
  .pipe(
    z
      .number()
      .positive("Hourly rate must be more than 0")
      .max(MAX_HOURLY_RATE, "Hourly rate is too high"),
  );

// The day a rate applies from, as "YYYY-MM-DD". Empty means today.
const EFFECTIVE_DATE_SCHEMA = z
  .string()
  .refine((date) => !date || z.iso.date().safeParse(date).success, {
    message: "Enter a valid date",
    abort: true,
  })
  .refine(
    (date) => !date || date >= getUtcToday(),
    "Effective date cannot be in the past",
  );

// The form that updates one user's rate. It turns the typed values into the request body of PATCH /users/:id/hourly-rate
export const HOURLY_RATE_SCHEMA = z
  .object({
    hourlyRate: z
      .string()
      .trim()
      .min(1, "Enter the hourly rate")
      .pipe(RATE_IN_POUNDS_SCHEMA),
    effectiveDate: EFFECTIVE_DATE_SCHEMA,
    reason: z.string().trim(),
  })
  // NOTE: the API rejects an empty date or reason, so an empty one is left out
  .transform(
    ({
      hourlyRate,
      effectiveDate,
      reason,
    }): UpdateUserHourlyRateRequestBody => ({
      hourlyRate,
      ...(effectiveDate && { effectiveDate }),
      ...(reason && { reason }),
    }),
  );

// NOTE: the form holds every field as text. Only the fields the chosen role uses are checked and sent, because the create user API rejects the others.
export const USER_SCHEMA = z
  .object({
    fullName: z.string().trim(),
    email: z.string().trim(),
    accountStatus: z.enum(["active", "inactive"]),
    companyId: z.string().trim(),
    role: z.enum(ROLES.map(({ key }) => key)),
    hourlyRate: z.string().trim(),
    hourlyRateEffectiveDate: z.string(),
    hourlyRateReason: z.string().trim(),
  })
  .superRefine(
    (
      { fullName, email, companyId, role, hourlyRate, hourlyRateEffectiveDate },
      refinement,
    ) => {
      const kind = USER_ROLE_KINDS[role];
      const addError = (path: string, message: string) =>
        refinement.addIssue({ code: "custom", path: [path], message });

      if (kind !== "tv" && !fullName) {
        addError("fullName", "Full name cannot be empty");
      }

      if (kind === "office" && !z.email().safeParse(email).success) {
        addError("email", "Please provide a valid email address");
      }

      if (
        !ROLES_WITHOUT_COMPANY.includes(role) &&
        !COMPANY_ID_PATTERN.test(companyId)
      ) {
        addError(
          "companyId",
          companyId ? "Invalid company ID format" : "Choose the company",
        );
      }

      // The rate is optional. Its date and reason count only with it.
      if (OPERATIVE_ROLES.includes(role) && hourlyRate) {
        const result = RATE_IN_POUNDS_SCHEMA.safeParse(hourlyRate);

        if (!result.success) {
          addError("hourlyRate", result.error.issues[0].message);
        }

        const date = EFFECTIVE_DATE_SCHEMA.safeParse(hourlyRateEffectiveDate);

        if (!date.success) {
          addError("hourlyRateEffectiveDate", date.error.issues[0].message);
        }
      }
    },
  )
  // Turns the form values into the request body of POST /users
  .transform((values): CreateUserRequestBody => {
    const { fullName, email, accountStatus, companyId, role } = values;
    const { hourlyRateEffectiveDate, hourlyRateReason } = values;
    const kind = USER_ROLE_KINDS[role];

    return {
      role,
      accountStatus,
      ...(kind !== "tv" && { fullName }),
      ...(kind === "office" && { email }),
      ...(!ROLES_WITHOUT_COMPANY.includes(role) && { companyId }),
      ...(OPERATIVE_ROLES.includes(role) &&
        values.hourlyRate !== "" && {
          hourlyRate: Number(values.hourlyRate),
          ...(hourlyRateEffectiveDate && { hourlyRateEffectiveDate }),
          ...(hourlyRateReason && { hourlyRateReason }),
        }),
    };
  });

// The filter choice that leaves nothing out
export const ALL_FILTER: AllFilter = "all";

export const USERS_PER_PAGE = 10;

export const COMPANIES_PER_PAGE = 10;

export const ALL_COMPANIES_ITEM: AppFilterItem = {
  itemLabel: "All companies",
  itemValue: ALL_FILTER,
};

export const ALL_CLIENTS_ITEM: AppFilterItem = {
  itemLabel: "All clients",
  itemValue: ALL_FILTER,
};

export const USER_STATUS_FILTER_ITEMS: AppFilterItem<UserStatusFilter>[] = [
  { itemLabel: "All statuses", itemValue: ALL_FILTER },
  ...USER_ACCOUNT_STATUS_OPTIONS.map(({ label, value }) => ({
    itemLabel: label,
    itemValue: value,
  })),
];

// NOTE: the listed roles have no email
export const OPERATIVE_HIDDEN_COLUMNS = ["email", "isInspector", "createdAt"];

// NOTE: every listed user is an inspector, so the Inspector column would only repeat "Yes"
export const INSPECTOR_HIDDEN_COLUMNS = ["email", "isInspector"];

export const USER_FORM_DEFAULT_VALUES: UserValues = {
  fullName: "",
  email: "",
  accountStatus: "active",
  companyId: "",
  role: "roofingPlanner",
  hourlyRate: "",
  hourlyRateEffectiveDate: "",
  hourlyRateReason: "",
};

// How the new user gets their sign-in details
export const SIGN_IN_NOTES: Record<RoleKind, string> = {
  office: "A password is generated and emailed to the user.",
  pin: "An employee ID and PIN are generated. They are shown only once.",
  tablet:
    "An employee ID and PIN are generated. They are shown only once. Only a gang leader can use them to sign in, together with the gang code.",
  tv: "An access code is generated. It is shown only once.",
};

export const HOURLY_RATE_DEFAULT_VALUES: HourlyRateValues = {
  hourlyRate: "",
  effectiveDate: "",
  reason: "",
};

// The form that edits a user. The role cannot change, so it decides which fields are checked and sent.
export const getUserEditSchema = (role: UserRole) => {
  const isOffice = USER_ROLE_KINDS[role] === "office";
  const needsCompany = !ROLES_WITHOUT_COMPANY.includes(role);

  return z
    .object({
      fullName: z.string().trim().min(1, "Full name cannot be empty"),
      email: z.string().trim(),
      companyId: z.string(),
    })
    .superRefine(({ email, companyId }, refinement) => {
      if (isOffice && !z.email().safeParse(email).success) {
        refinement.addIssue({
          code: "custom",
          path: ["email"],
          message: "Please provide a valid email address",
        });
      }

      if (needsCompany && !companyId) {
        refinement.addIssue({
          code: "custom",
          path: ["companyId"],
          message: "Choose the company",
        });
      }
    })
    .transform(({ fullName, email, companyId }): UpdateUserRequestBody => ({
      fullName,
      ...(isOffice && { email }),
      ...(needsCompany && { companyId }),
    }));
};

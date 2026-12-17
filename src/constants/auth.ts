import {
  CalendarDays,
  Layers,
  Lock,
  Mail,
  PencilLine,
  PoundSterling,
  Receipt,
  Settings,
  Shield,
  Tv,
  Users,
  Wrench,
} from "lucide-react";
import { z } from "zod";

import type {
  FieldSigninRequestBody,
  OfficeSigninRequestBody,
  RoofingTabletSigninRequestBody,
  UserRole,
  WallboardSigninRequestBody,
} from "@/response-types/authResponseType";
import type {
  BrandFeature,
  Role,
  RoleKind,
  SignInField,
  SignInValues,
} from "@/types/auth";

const FOUR_DIGITS = /^\d{4}$/;

export const ROLES: Role[] = [
  {
    key: "director",
    shortName: "Director",
    title: "Director",
    kind: "office",
    icon: Shield,
    description:
      "Sees both companies, approves the weekly scaffold bill, and is the only role with costs and profit.",
  },
  {
    key: "roofingPlanner",
    shortName: "Planner",
    title: "Roofing Planner",
    kind: "office",
    icon: CalendarDays,
    description:
      "One of three equal planners. Creates jobs, allocates gangs, verifies finished visits and approves Friday timesheets.",
  },
  {
    key: "scaffOpsController",
    shortName: "Scaff-Ops",
    title: "Scaff-Ops Controller",
    kind: "office",
    icon: Layers,
    description:
      "Runs the erection queue, inspections, Do Not Use, strike authorisation and the weekly bill.",
  },
  {
    key: "accounts",
    shortName: "Accounts",
    title: "Accounts",
    kind: "office",
    icon: PoundSterling,
    description:
      "Xero CSV, QuickBooks hand-off and CIS. Reads job data and cannot change it.",
  },
  {
    key: "administrator",
    shortName: "Admin",
    title: "Administrator",
    kind: "office",
    icon: Settings,
    description:
      "Sets up users, rates, gangs, clients and SOR. Access is limited, time-boxed and every action is audited.",
  },
  {
    key: "opsLeaderPreSurveys",
    shortName: "Ops Leader / Pre-Surveys",
    title: "Ops Leader / Pre-Surveys",
    kind: "pin",
    icon: PencilLine,
    description:
      "Tablet. Surveys unallocated roofing jobs before work is planned, adds notes and photographs, raises scaffold requests and submits it all to the planners.",
  },
  {
    key: "roofingOperative",
    shortName: "Roofing Operative",
    title: "Roofing Operative",
    kind: "tablet",
    icon: Wrench,
    description:
      "The gang tablet. One per gang, and only the Operative Leader signs in with the gang code. Never sees pay, labour cost or profit.",
  },
  {
    key: "scaffoldingOperative",
    shortName: "Scaff. Operative",
    title: "Scaffolding Operative",
    kind: "pin",
    icon: Users,
    description:
      "Own device. Clocks in and out for the day and joins or leaves jobs. Only they can clock themselves in or out.",
  },
  {
    key: "wallboard",
    shortName: "Wallboard",
    title: "Wallboard",
    kind: "tv",
    icon: Tv,
    description:
      "Office TV. A special login that opens a read-only view with no pay, profit or personal details.",
  },
];

// The first page each role sees after signing in
export const ROLE_HOME_PATHS: Record<UserRole, string> = {
  director: "/director/live-operations",
  roofingPlanner: "/planner/planning-board",
  scaffOpsController: "/controller/dashboard",
  accounts: "/accounts/completed-jobs",
  administrator: "/admin/people",
  opsLeaderPreSurveys: "/surveys/jobs-to-survey",
  roofingOperative: "/operative/jobs",
  scaffoldingOperative: "/scaf-op/my-clock",
  wallboard: "/wallboard",
};

export const BRAND_FEATURES: BrandFeature[] = [
  {
    icon: CalendarDays,
    title: "Plan and allocate",
    text: "Six roofing gangs, two scaffolding gangs, one live board.",
  },
  {
    icon: Shield,
    title: "Safety built in",
    text: "RAMS checks, 7-day scaffold inspections and Do Not Use warnings.",
  },
  {
    icon: Receipt,
    title: "Billing and insight",
    text: "Weekly scaffold approval, exports, job costs and profit for directors.",
  },
];

// Each sign-in kind has its own fields and validation rules. The rules match the sign-in API.
export const SIGN_IN_FORM_CONFIG: Record<
  RoleKind,
  {
    hint: string;
    fields: SignInField[];
    schema: z.ZodType<SignInValues, SignInValues>;
  }
> = {
  office: {
    hint: "Use your HG-Ops email and password.",
    fields: [
      {
        name: "email",
        label: "Email address",
        type: "email",
        autoComplete: "username",
        icon: Mail,
      },
      {
        name: "password",
        label: "Password",
        type: "password",
        autoComplete: "current-password",
        icon: Lock,
      },
    ],
    schema: z.object({
      email: z.email("Enter a valid email address"),
      password: z.string().min(1, "Password is required"),
    }) satisfies z.ZodType<Omit<OfficeSigninRequestBody, "role">>,
  },
  pin: {
    hint: "Use your employee ID and PIN.",
    fields: [
      {
        name: "employeeId",
        label: "Employee ID",
        type: "text",
        autoComplete: "username",
        inputMode: "numeric",
        maxLength: 4,
      },
      {
        name: "pin",
        label: "PIN",
        type: "password",
        autoComplete: "current-password",
        inputMode: "numeric",
        maxLength: 4,
        icon: Lock,
      },
    ],
    schema: z.object({
      employeeId: z
        .string()
        .trim()
        .regex(FOUR_DIGITS, "Employee ID must be 4 digits"),
      pin: z.string().regex(FOUR_DIGITS, "PIN must be 4 digits"),
    }) satisfies z.ZodType<Omit<FieldSigninRequestBody, "role">>,
  },
  tablet: {
    hint: "Use your gang code and the leader ID and PIN. Only the gang leader can sign in.",
    fields: [
      {
        name: "gangCode",
        label: "Gang code",
        type: "text",
        autoComplete: "off",
        icon: Users,
      },
      {
        name: "employeeId",
        label: "Leader ID",
        type: "text",
        autoComplete: "username",
        inputMode: "numeric",
        maxLength: 4,
      },
      {
        name: "pin",
        label: "Leader PIN",
        type: "password",
        autoComplete: "current-password",
        inputMode: "numeric",
        maxLength: 4,
        icon: Lock,
      },
    ],
    schema: z.object({
      gangCode: z.string().trim().min(1, "Gang code is required"),
      employeeId: z
        .string()
        .trim()
        .regex(FOUR_DIGITS, "Leader ID must be 4 digits"),
      pin: z.string().regex(FOUR_DIGITS, "PIN must be 4 digits"),
    }) satisfies z.ZodType<Omit<RoofingTabletSigninRequestBody, "role">>,
  },
  tv: {
    hint: "Opens the wallboard only.",
    fields: [
      {
        name: "accessCode",
        label: "Wallboard access code",
        type: "text",
        autoComplete: "off",
      },
    ],
    schema: z.object({
      accessCode: z.string().trim().min(1, "Access code is required"),
    }) satisfies z.ZodType<Omit<WallboardSigninRequestBody, "role">>,
  },
};

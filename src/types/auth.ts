import type { LucideIcon } from "lucide-react";

import type { UserRole } from "@/response-types/authResponseType";

export type RoleKind = "office" | "pin" | "tablet" | "tv";

export type Role = {
  // The role name the API knows
  key: UserRole;
  shortName: string;
  title: string;
  kind: RoleKind;
  icon: LucideIcon;
  description: string;
};

export type BrandFeature = {
  icon: LucideIcon;
  title: string;
  text: string;
};

// A role kind fills only its own fields, named as the sign-in API expects them
export type SignInValues = {
  email?: string;
  password?: string;
  gangCode?: string;
  employeeId?: string;
  pin?: string;
  accessCode?: string;
};

export type SignInField = {
  name: keyof SignInValues;
  label: string;
  type: "email" | "text" | "password";
  autoComplete: string;
  inputMode?: "numeric";
  maxLength?: number;
  icon?: LucideIcon;
};

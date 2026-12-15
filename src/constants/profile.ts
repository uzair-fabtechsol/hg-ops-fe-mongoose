import { z } from "zod";

const NAME_AND_EMAIL = {
  fullName: z.string().trim().min(1, "Full name is required"),
  email: z.email("Enter a valid email address"),
};

export const PROFILE_DETAILS_SCHEMA = z.object({
  ...NAME_AND_EMAIL,
  mobile: z.string().optional(),
});

// For roles that receive sign-in codes on their phone
export const PROFILE_DETAILS_WITH_MOBILE_SCHEMA = z.object({
  ...NAME_AND_EMAIL,
  mobile: z.string().trim().min(7, "Enter a valid mobile number"),
});

export const PROFILE_PREFERENCES_SCHEMA = z.object({
  defaultView: z.string(),
});

export const PROFILE_PASSWORD_SCHEMA = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "Use at least 8 characters"),
});

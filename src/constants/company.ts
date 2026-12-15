import { z } from "zod";

import type {
  CompanyStatus,
  CompanyType,
  CreateCompanyRequestBody,
} from "@/response-types/companyResponseTypes";
import type { CompanyValues } from "@/types/admin";

// CONSTANTS
export const COMPANY_STATUS_OPTIONS: { value: CompanyStatus; label: string }[] =
  [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

export const COMPANY_TYPE_OPTIONS: { value: CompanyType; label: string }[] = [
  { value: "roofing", label: "Roofing" },
  { value: "scaffolding", label: "Scaffolding" },
];

export const COMPANY_FORM_DEFAULT_VALUES: CompanyValues = {
  type: "roofing",
  registeredBusinessName: "",
  companyNumber: "",
  vatNumber: "",
  email: "",
  phone: "",
  fullAddress: "",
  status: "active",
};

export const COMPANY_SCHEMA = z
  .object({
    type: z.enum(["roofing", "scaffolding"]),
    registeredBusinessName: z
      .string()
      .trim()
      .min(1, "Enter the registered business name"),
    companyNumber: z.string().trim(),
    vatNumber: z.string().trim(),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z.string().trim(),
    fullAddress: z.string().trim().min(1, "Enter the full address"),
    status: z.enum(["active", "inactive"]),
  })
  .transform(
    ({
      type,
      registeredBusinessName,
      companyNumber,
      vatNumber,
      email,
      phone,
      fullAddress,
      status,
    }): CreateCompanyRequestBody => ({
      type,
      registeredBusinessName,
      ...(companyNumber && { companyNumber }),
      ...(vatNumber && { vatNumber }),
      email,
      ...(phone && { phone }),
      fullAddress,
      status,
    }),
  );

// IMPORTS
import { z } from "zod";

import type { CreateClientRequestBody } from "@/response-types/clientResponseType";
import { ALL_FILTER } from "@/constants/user";
import type {
  ClientStatusFilter,
  ClientTypeFilter,
  ClientValues,
} from "@/types/admin";
import type { AppFilterItem } from "@/types/ui";

// CONSTANTS
export const CLIENT_TYPE_OPTIONS: {
  value: ClientValues["clientType"];
  label: string;
}[] = [
  { value: "individual", label: "Individual" },
  { value: "business", label: "Business" },
];

export const CLIENTS_PER_PAGE = 10;

export const CLIENT_TYPE_FILTER_ITEMS: AppFilterItem<ClientTypeFilter>[] = [
  { itemLabel: "All types", itemValue: ALL_FILTER },
  ...CLIENT_TYPE_OPTIONS.map(({ label, value }) => ({
    itemLabel: label,
    itemValue: value,
  })),
];

export const CLIENT_SOURCE_TYPE_OPTIONS: {
  value: ClientValues["sourceType"];
  label: string;
}[] = [
  { value: "private", label: "Private" },
  { value: "platform", label: "Platform" },
];

export const CLIENT_STATUS_OPTIONS: {
  value: ClientValues["status"];
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const CLIENT_STATUS_FILTER_ITEMS: AppFilterItem<ClientStatusFilter>[] = [
  { itemLabel: "All statuses", itemValue: ALL_FILTER },
  ...CLIENT_STATUS_OPTIONS.map(({ label, value }) => ({
    itemLabel: label,
    itemValue: value,
  })),
];

export const CLIENT_SCHEMA = z
  .object({
    fullName: z.string().trim().min(1, "Full name cannot be empty"),
    clientType: z.enum(["individual", "business"]),
    registeredBusinessName: z.string().trim(),
    companyNumber: z.string().trim(),
    vatNumber: z.string().trim(),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z.string().trim().min(1, "Phone cannot be empty"),
    fullAddress: z.string().trim().min(1, "Full address cannot be empty"),
    sourceType: z.enum(["private", "platform"]),
    sourcePlatformName: z.string().trim(),
    sourcePlatformReference: z.string().trim(),
    sourceDescription: z.string().trim(),
    status: z.enum(["active", "inactive"]),
    notes: z.string().trim(),
    companyIds: z.array(z.string()).min(1, "Choose at least one company"),
  })
  .superRefine((values, refinement) => {
    const addError = (path: string, message: string) =>
      refinement.addIssue({ code: "custom", path: [path], message });

    if (values.clientType === "business" && !values.registeredBusinessName) {
      addError(
        "registeredBusinessName",
        "Registered business name cannot be empty",
      );
    }

    if (values.sourceType === "platform") {
      if (!values.sourcePlatformName) {
        addError("sourcePlatformName", "Platform name cannot be empty");
      }
      if (!values.sourcePlatformReference) {
        addError(
          "sourcePlatformReference",
          "Platform reference cannot be empty",
        );
      }
    }
  })
  // NOTE: business and platform details are sent only for those types, and an empty optional field is left out
  .transform(
    ({
      fullName,
      clientType,
      registeredBusinessName,
      companyNumber,
      vatNumber,
      email,
      phone,
      fullAddress,
      sourceType,
      sourcePlatformName,
      sourcePlatformReference,
      sourceDescription,
      status,
      notes,
      companyIds,
    }): CreateClientRequestBody => ({
      fullName,
      clientType,
      email,
      phone,
      fullAddress,
      source: {
        type: sourceType,
        ...(sourceType === "platform" && {
          platformName: sourcePlatformName,
          platformReference: sourcePlatformReference,
        }),
        ...(sourceDescription && { description: sourceDescription }),
      },
      status,
      companyIds,
      ...(notes && { notes }),
      ...(clientType === "business" && {
        registeredBusinessName,
        ...(companyNumber && { companyNumber }),
        ...(vatNumber && { vatNumber }),
      }),
    }),
  );

export const CLIENT_FORM_DEFAULT_VALUES: ClientValues = {
  fullName: "",
  clientType: "individual",
  registeredBusinessName: "",
  companyNumber: "",
  vatNumber: "",
  email: "",
  phone: "",
  fullAddress: "",
  sourceType: "private",
  sourcePlatformName: "",
  sourcePlatformReference: "",
  sourceDescription: "",
  status: "active",
  notes: "",
  companyIds: [],
};

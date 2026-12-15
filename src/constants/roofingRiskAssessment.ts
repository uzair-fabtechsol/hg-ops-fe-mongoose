// IMPORTS
import { z } from "zod";

import { ALL_FILTER } from "@/constants/user";
import type { RoofingRiskAssessment } from "@/response-types/roofingRiskAssessmentResponseType";
import type {
  RoofingRiskAssessmentStatusFilter,
  RoofingRiskAssessmentValues,
} from "@/types/admin";
import type { AppFilterItem } from "@/types/ui";

// CONSTANTS
export const ROOFING_RISK_ASSESSMENTS_PER_PAGE = 9;

export const ROOFING_RISK_ASSESSMENT_STATUS_OPTIONS: {
  value: RoofingRiskAssessment["status"];
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const ROOFING_RISK_ASSESSMENT_STATUS_FILTER_ITEMS: AppFilterItem<RoofingRiskAssessmentStatusFilter>[] =
  [
    { itemLabel: "All", itemValue: ALL_FILTER },
    { itemLabel: "Active", itemValue: "active" },
    { itemLabel: "Inactive", itemValue: "inactive" },
  ];

export const ROOFING_RISK_ASSESSMENT_FORM_DEFAULT_VALUES: RoofingRiskAssessmentValues =
  {
    hazardTitle: "",
    questionText: "",
    helpText: "",
    isCritical: false,
    isPhotoRequired: false,
    status: "active",
  };

export const ROOFING_RISK_ASSESSMENT_SCHEMA = z.object({
  hazardTitle: z.string().trim().min(1, "Enter the hazard title"),
  questionText: z.string().trim().min(1, "Enter the question"),
  helpText: z.string().trim(),
  isCritical: z.boolean(),
  isPhotoRequired: z.boolean(),
  status: z.enum(["active", "inactive"]),
});

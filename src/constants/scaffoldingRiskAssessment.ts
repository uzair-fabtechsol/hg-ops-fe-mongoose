// IMPORTS
import { z } from "zod";

import { ALL_FILTER } from "@/constants/user";
import type {
  ScaffoldingRiskAssessment,
  ScaffoldingActivityType,
} from "@/response-types/scaffoldingRiskAssessmentResponseType";
import type {
  ScaffoldingRiskAssessmentActivityFilter,
  ScaffoldingRiskAssessmentStatusFilter,
  ScaffoldingRiskAssessmentValues,
} from "@/types/admin";
import type { AppFilterItem } from "@/types/ui";

// CONSTANTS
export const SCAFFOLDING_RISK_ASSESSMENTS_PER_PAGE = 9;

export const SCAFFOLDING_RISK_ASSESSMENT_STATUS_OPTIONS: {
  value: ScaffoldingRiskAssessment["status"];
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const SCAFFOLDING_RISK_ASSESSMENT_STATUS_FILTER_ITEMS: AppFilterItem<ScaffoldingRiskAssessmentStatusFilter>[] =
  [
    { itemLabel: "All", itemValue: ALL_FILTER },
    { itemLabel: "Active", itemValue: "active" },
    { itemLabel: "Inactive", itemValue: "inactive" },
  ];

export const SCAFFOLDING_RISK_ASSESSMENT_ACTIVITY_OPTIONS: {
  value: ScaffoldingActivityType;
  label: string;
}[] = [
  { value: "erection", label: "Erection" },
  { value: "alteration", label: "Alteration" },
  { value: "dismantling", label: "Dismantling" },
];

export const SCAFFOLDING_RISK_ASSESSMENT_ACTIVITY_FILTER_ITEMS: AppFilterItem<ScaffoldingRiskAssessmentActivityFilter>[] =
  [
    { itemLabel: "All", itemValue: ALL_FILTER },
    ...SCAFFOLDING_RISK_ASSESSMENT_ACTIVITY_OPTIONS.map(({ value, label }) => ({
      itemLabel: label,
      itemValue: value,
    })),
  ];

export const SCAFFOLDING_RISK_ASSESSMENT_FORM_DEFAULT_VALUES: ScaffoldingRiskAssessmentValues =
  {
    activityTypes: [],
    hazardTitle: "",
    questionText: "",
    helpText: "",
    isCritical: false,
    isPhotoRequired: false,
    status: "active",
  };

export const SCAFFOLDING_RISK_ASSESSMENT_SCHEMA = z.object({
  activityTypes: z
    .array(z.enum(["erection", "alteration", "dismantling"]))
    .min(1, "Choose at least one activity"),
  hazardTitle: z.string().trim().min(1, "Enter the hazard title"),
  questionText: z.string().trim().min(1, "Enter the question"),
  helpText: z.string().trim(),
  isCritical: z.boolean(),
  isPhotoRequired: z.boolean(),
  status: z.enum(["active", "inactive"]),
});

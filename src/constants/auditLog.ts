// IMPORTS
import type { AuditLogArea } from "@/response-types/auditLogResponseType";
import type { AppFilterItem } from "@/types/ui";

// CONSTANTS
export const ALL = "all";

export const AUDIT_LOGS_PER_PAGE = 10;

// The actor filter, which lists the users page by page
export const ACTORS_PER_PAGE = 10;
export const ALL_ACTORS_ITEM: AppFilterItem = {
  itemLabel: "All actors",
  itemValue: ALL,
};

export const AREA_FILTER_ITEMS: AppFilterItem<AuditLogArea | typeof ALL>[] = [
  { itemLabel: "All areas", itemValue: ALL },
  { itemLabel: "Auth", itemValue: "auth" },
  { itemLabel: "Users", itemValue: "users" },
  { itemLabel: "Companies", itemValue: "companies" },
  { itemLabel: "Clients", itemValue: "clients" },
  { itemLabel: "Contracts", itemValue: "contracts" },
  { itemLabel: "SOR lines", itemValue: "sorLines" },
  { itemLabel: "Priority rules", itemValue: "priorityRules" },
  { itemLabel: "Variation rules", itemValue: "variationRules" },
  {
    itemLabel: "Roofing risk assessments",
    itemValue: "roofingRiskAssessments",
  },
  {
    itemLabel: "Roofing method statements",
    itemValue: "roofingMethodStatements",
  },
  {
    itemLabel: "Scaffolding risk assessments",
    itemValue: "scaffoldingRiskAssessments",
  },
  {
    itemLabel: "Scaffolding method statements",
    itemValue: "scaffoldingMethodStatements",
  },
  { itemLabel: "Roofing gang settings", itemValue: "roofingGangSettings" },
  {
    itemLabel: "Scaffolding gang settings",
    itemValue: "scaffoldingGangSettings",
  },
  { itemLabel: "Gangs", itemValue: "gangs" },
  { itemLabel: "Material categories", itemValue: "materialCategories" },
  { itemLabel: "Suppliers", itemValue: "suppliers" },
  { itemLabel: "Materials", itemValue: "materials" },
  { itemLabel: "Vans", itemValue: "vans" },
  { itemLabel: "Van stock", itemValue: "vanStocks" },
];

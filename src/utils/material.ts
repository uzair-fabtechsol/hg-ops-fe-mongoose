// IMPORTS
import { MATERIAL_UNIT_OPTIONS } from "@/constants/materials";
import type { MaterialUnit } from "@/response-types/materialResponseType";

export const getUnitLabel = (unit: MaterialUnit) =>
  MATERIAL_UNIT_OPTIONS.find(({ value }) => value === unit)?.label ?? unit;

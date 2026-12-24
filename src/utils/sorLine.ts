// IMPORTS
import { SOR_LINE_UNIT_OPTIONS } from "@/constants/sorLine";
import type { SorLineUnit } from "@/response-types/sorLineResponseType";

// The unit as shown on screen, such as "m²" for "M2"
// FUNCTION
export const getSorUnitLabel = (unit: SorLineUnit) =>
  SOR_LINE_UNIT_OPTIONS.find(({ value }) => value === unit)?.label ?? unit;

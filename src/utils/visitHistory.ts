// IMPORTS
import {
  VISIT_HISTORY_CODE_KEYS,
  VISIT_HISTORY_FIELD_LABELS,
  VISIT_HISTORY_ITEM_KEYS,
  VISIT_HISTORY_PHOTO_FIELDS,
} from "@/constants/visitHistory";
import type { JobVisitHistoryChange } from "@/response-types/jobVisitResponseType";
import type { VisitHistoryValueData } from "@/types/shared";
import {
  camelToTitleCase,
  formatDateTime,
  formatUtcDate,
} from "@/utils/format";

// HELPER FUNCTIONS
const getFieldLabel = (key: string) =>
  VISIT_HISTORY_FIELD_LABELS[key] ?? camelToTitleCase(key);

const formatScalar = (key: string, value: unknown) => {
  if (typeof value === "boolean") return value ? "Yes" : "No";

  const text = String(value);

  if (key === "visitDate") return formatUtcDate(text);
  if (key.endsWith("At")) return formatDateTime(text);

  return VISIT_HISTORY_CODE_KEYS.includes(key) ? camelToTitleCase(text) : text;
};

// Adds one old or new value to what is shown. The API sends no fixed shape: it depends on the field
const addValue = (
  result: VisitHistoryValueData,
  key: string,
  value: unknown,
  label?: string,
) => {
  if (value === null || value === undefined || value === "") return;

  if (VISIT_HISTORY_PHOTO_FIELDS.includes(key)) {
    result.photos.push(...[value].flat().map(String));
  } else if (key === "brandedPdf") {
    result.fileUrl = String(value);
  } else if (typeof value === "object") {
    // A whole item, an outcome, a block or a timer event
    const item = value as Record<string, unknown>;

    VISIT_HISTORY_ITEM_KEYS.forEach((itemKey) =>
      addValue(result, itemKey, item[itemKey], getFieldLabel(itemKey)),
    );
  } else {
    const text = formatScalar(key, value);

    result.lines.push(label ? `${label}: ${text}` : text);
  }
};

// FUNCTION
export const getHistoryValue = (field: string, value: unknown) => {
  const result: VisitHistoryValueData = {
    lines: [],
    photos: [],
    fileUrl: null,
  };

  addValue(result, field.split(".").at(-1) ?? field, value);

  return result;
};

// "Summary", or for a value of an item "Question “Is the roof safe?” · Answer"
// FUNCTION
export const getHistoryChangeLabel = ({
  field,
  itemLabel,
}: JobVisitHistoryChange) => {
  const [list, key] = field.split(".");
  const name = itemLabel
    ? `${getFieldLabel(list)} “${itemLabel}”`
    : getFieldLabel(list);

  return key ? `${name} · ${getFieldLabel(key)}` : name;
};

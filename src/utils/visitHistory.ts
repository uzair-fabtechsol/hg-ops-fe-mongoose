// IMPORTS
import {
  VISIT_HISTORY_CODE_KEYS,
  VISIT_HISTORY_FIELD_LABELS,
  VISIT_HISTORY_ITEM_KEYS,
  VISIT_HISTORY_PHOTO_FIELDS,
} from "@/constants/visitHistory";
import type { JobVisitHistoryEntry } from "@/response-types/jobVisitResponseType";
import type { VisitHistoryLine, VisitHistoryValueData } from "@/types/shared";
import { formatDuration } from "@/utils/date";
import {
  camelToTitleCase,
  formatDateTime,
  formatExactMoney,
  penceToPounds,
  formatUtcDate,
} from "@/utils/format";

// HELPER FUNCTIONS
const getFieldLabel = (key: string) =>
  VISIT_HISTORY_FIELD_LABELS[key] ?? camelToTitleCase(key);

const formatScalar = (key: string, value: unknown) => {
  if (typeof value === "boolean") return value ? "Yes" : "No";

  const text = String(value);

  if (key === "visitDate") return formatUtcDate(text);
  if (key === "totalPriceInPence")
    return formatExactMoney(penceToPounds(Number(value)));
  if (key.endsWith("At")) return formatDateTime(text);
  if (key === "totalMinutesWorked" || key === "totalMinutesApproved")
    return formatDuration(Number(value) * 60_000);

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
  } else if (key === "brandedPdf" || key === "pdf") {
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
const getHistoryValue = (field: string, value: unknown) => {
  const result: VisitHistoryValueData = {
    lines: [],
    photos: [],
    fileUrl: null,
  };

  addValue(result, field.split(".").at(-1) ?? field, value);

  return result;
};

// FUNCTION
export const hasHistoryValue = ({
  lines,
  photos,
  fileUrl,
}: VisitHistoryValueData) =>
  lines.length > 0 || photos.length > 0 || fileUrl !== null;

// What an entry changed, one line each. "Summary", or for a value of an item "Question “Is the roof safe?” · Answer"
// NOTE: a timer action changes several values for every person, which is too much to read, so only the names are listed. A correction and an approval show their old and new values
// FUNCTION
export const getHistoryLines = ({ action, changes }: JobVisitHistoryEntry) => {
  // NOTE: these two are about one person, so their values are listed
  const showsValues =
    action === "timesCorrected" || action === "timeSheetApproved";
  const people = new Set<string>();
  const lines: VisitHistoryLine[] = [];

  changes.forEach(({ field, itemId, itemLabel, from, to }, index) => {
    const [list, key] = field.split(".");

    // NOTE: "Report saved: yes" only repeats the report itself
    if (field === "isPdfGenerated") return;

    if (list === "visitTimeSheet" && !showsValues) {
      if (itemLabel) people.add(itemLabel);
      return;
    }

    const name = itemLabel
      ? `${getFieldLabel(list)} “${itemLabel}”`
      : getFieldLabel(list);

    lines.push({
      key: `${field}-${itemId}-${index}`,
      label: key ? `${name} · ${getFieldLabel(key)}` : name,
      from: getHistoryValue(field, from),
      to: getHistoryValue(field, to),
    });
  });

  if (people.size === 0) return lines;

  return [
    {
      key: "people",
      label: action === "completed" ? "Timers stopped for" : "People",
      from: getHistoryValue("", null),
      to: getHistoryValue("", [...people].join(", ")),
    },
    ...lines,
  ];
};

// IMPORTS
import { isAxiosError } from "axios";

import { toast } from "@/components/ui/toast";
import type {
  ApiErrorResponse,
  ValidationErrorData,
} from "@/response-types/authResponseType";

// CONSTANTS
const FALLBACK_TITLE = "Something went wrong";

const TIMEOUT_CODES = ["ECONNABORTED", "ETIMEDOUT"];

// Longer than a normal toast, so there is time to read a list of errors
const ERROR_TOAST_MS = 10_000;

// Database ids in the `data` of an error mean nothing to the user, and the message already says which record
const HIDDEN_DETAIL_KEYS = ["ongoingJobVisitId", "ongoingJobVisitIds"];

// HELPER FUNCTIONS
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isErrorBody = (body: unknown): body is ApiErrorResponse =>
  isRecord(body) && typeof body.message === "string";

const isValidationItem = (
  item: unknown,
): item is ValidationErrorData["errors"][number] =>
  isRecord(item) && typeof item.message === "string";

const isEmpty = (value: unknown) =>
  value === null || value === undefined || value === "" || value === 0;

// For example "selectedSorLines" becomes "Selected SOR lines"
const toLabel = (key: string) => {
  const words = key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replace(/\bsor\b/g, "SOR")
    .replace(/\bids\b/g, "IDs");

  return words.charAt(0).toUpperCase() + words.slice(1);
};

const toText = (value: unknown) =>
  isRecord(value) ? JSON.stringify(value) : String(value);

const isNamedUser = (
  item: unknown,
): item is { fullName: string; employeeId?: string | null } =>
  isRecord(item) && typeof item.fullName === "string";

// One list entry. A validation error also names its field, which is empty when the error is about the whole request. A user is shown by name.
const toListItem = (item: unknown) => {
  if (isNamedUser(item)) {
    return item.employeeId
      ? `${item.fullName} (${item.employeeId})`
      : item.fullName;
  }

  if (!isValidationItem(item)) return toText(item);

  return item.field ? `${item.message} (${item.field})` : item.message;
};

// Each item on its own line: "1: ...", "2: ..."
const toNumberedList = (items: unknown[]) =>
  items.map((item, index) => `${index + 1}: ${toListItem(item)}`).join("\n");

// Turns the `data` of an error into the toast description, whatever its shape
const getErrorDetails = (data: unknown) => {
  if (isEmpty(data)) return undefined;

  if (Array.isArray(data)) return toNumberedList(data) || undefined;

  if (!isRecord(data)) return toText(data);

  // Validation errors need no heading, the title already says what failed
  if (Array.isArray(data.errors)) {
    return toNumberedList(data.errors) || undefined;
  }

  // Everything else, such as counts or ids: one "Label: value" per entry, without empty values
  const lines = Object.entries(data)
    .filter(
      ([key, value]) => !HIDDEN_DETAIL_KEYS.includes(key) && !isEmpty(value),
    )
    .map(([key, value]) =>
      Array.isArray(value)
        ? `${toLabel(key)}:\n${toNumberedList(value)}`
        : `${toLabel(key)}: ${toText(value)}`,
    );

  return lines.join("\n") || undefined;
};

const getToastText = (error: unknown) => {
  if (!isAxiosError(error)) return { title: FALLBACK_TITLE };

  if (error.code && TIMEOUT_CODES.includes(error.code)) {
    return {
      title: "The request timed out",
      description: "Check whether it was saved before trying again.",
    };
  }

  // No response at all: offline, server down or a blocked origin
  if (!error.response) {
    return {
      title: "Cannot reach the server",
      description: "Check your connection and try again.",
    };
  }

  const body: unknown = error.response.data;

  // For example an HTML page from a wrong base URL
  if (!isErrorBody(body)) {
    return { title: FALLBACK_TITLE, description: error.message };
  }

  return { title: body.message, description: getErrorDetails(body.data) };
};

// Shows any failed API call as an error toast: the server's message as the title and its data as the description
// FUNCTION
export const handleApiError = (error: unknown) => {
  // NOTE: log only the message. An Axios error also holds the request body, which can contain a password or PIN.
  if (error instanceof Error) console.log(error.message);

  toast.add({
    type: "error",
    timeout: ERROR_TOAST_MS,
    ...getToastText(error),
  });
};

// The server's own message, for a screen that shows why something could not be loaded
// FUNCTION
export const getApiErrorMessage = (error: unknown) => {
  if (!isAxiosError(error)) return undefined;

  const body: unknown = error.response?.data;

  return isErrorBody(body) ? body.message : undefined;
};

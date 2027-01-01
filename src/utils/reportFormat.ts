// IMPORTS
import { EMPTY_VALUE } from "@/constants/ui";
import { REPORT_PHOTOS_PER_ROW } from "@/constants/visitReport";
import { formatDate, formatDateTime } from "@/utils/format";

// The values of the PDF reports, shown as a dash when there is none

// FUNCTION
export const orEmpty = (value: string | null | undefined) =>
  value || EMPTY_VALUE;

// FUNCTION
export const dateOrEmpty = (value: string | null | undefined) =>
  value ? formatDate(value) : EMPTY_VALUE;

// FUNCTION
export const dateTimeOrEmpty = (value: string | null | undefined) =>
  value ? formatDateTime(value) : EMPTY_VALUE;

// FUNCTION
export const getPhotoRows = (photos: string[]) =>
  Array.from(
    { length: Math.ceil(photos.length / REPORT_PHOTOS_PER_ROW) },
    (_, row) =>
      photos.slice(
        row * REPORT_PHOTOS_PER_ROW,
        (row + 1) * REPORT_PHOTOS_PER_ROW,
      ),
  );

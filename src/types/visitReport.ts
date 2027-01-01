import type { Job } from "@/response-types/jobResponseType";
import type {
  JobVisitResponseData,
  JobVisitSorLine,
  JobVisitVariation,
} from "@/response-types/jobVisitResponseType";

// TYPES
// Everything the branded PDF of a completed visit is made from
export type VisitReportData = {
  visit: JobVisitResponseData;
  // null if the job no longer exists
  job: Job | null;
  // null for a job without a contract
  sorLines: JobVisitSorLine[] | null;
};

// The logo and photos as data URLs, keyed by the address they were read from
export type VisitReportImages = Record<string, string>;

export type VisitReportDocumentProps = VisitReportData & {
  images: VisitReportImages;
};

// Everything the PDF of one variation is made from
export type VariationReportData = {
  visit: JobVisitResponseData;
  // null if the job no longer exists
  job: Job | null;
  variation: JobVisitVariation;
};

export type VariationReportDocumentProps = VariationReportData & {
  images: VisitReportImages;
};

export type ReportJobSectionsProps = Pick<VisitReportData, "visit" | "job">;

export type ReportSectionProps = {
  title: string;
  children: React.ReactNode;
  // For a section shorter than a page, so it is never cut
  keepTogether?: boolean;
  // For a first block that can be taller than a page, so it is not forced onto one
  canSplitFirst?: boolean;
};

export type ReportField = { label: string; value: string };

export type ReportFieldsProps = { fields: ReportField[] };

export type ReportColumn = { label: string; width: number };

export type ReportTableProps = {
  columns: ReportColumn[];
  rows: string[][];
  emptyText: string;
  // The title of a section that holds only this table, so it stays with the first row
  sectionTitle?: string;
};

export type ReportPhotosProps = {
  photos: string[];
  images: VisitReportImages;
};

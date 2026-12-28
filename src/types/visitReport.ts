import type { Job } from "@/response-types/jobResponseType";
import type {
  JobVisitResponseData,
  JobVisitSorLine,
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

export type ReportSectionProps = {
  title: string;
  children: React.ReactNode;
  // For a short section, so its title is never left alone at the end of a page
  keepTogether?: boolean;
};

export type ReportField = { label: string; value: string };

export type ReportFieldsProps = { fields: ReportField[] };

export type ReportColumn = { label: string; width: number };

export type ReportTableProps = {
  columns: ReportColumn[];
  rows: string[][];
  emptyText: string;
};

export type ReportPhotosProps = {
  photos: string[];
  images: VisitReportImages;
};

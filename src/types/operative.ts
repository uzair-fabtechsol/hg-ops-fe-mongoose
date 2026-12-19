import type { JobVisitResponseData } from "@/response-types/jobVisitResponseType";
import type { LucideIcon } from "lucide-react";
import type { Job } from "@/response-types/jobResponseType";
export type OperativeSorLine = {
  code: string;
  description: string;
  unit: string;
  // The agreed quantity from the client price list
  quantity: number;
  // Price of one unit, used for the value of the line
  rate: number;
};

export type OperativeJob = {
  ref: string;
  address: string;
  client: string;
  slot: string;
  priority: string;
  title: string;
  description: string;
  access: string;
  scaffold: string;
  value: string;
  sorLines: OperativeSorLine[];
};

export type SorCatalogueItem = {
  code: string;
  description: string;
  unit: string;
};

export type VanItem = { name: string; onVan: number };

export type PhotoKind = "before" | "after";

export type JobPhoto = {
  id: string;
  url: string;
  kind: string;
  label: string;
};

export type NoteScope = "visit" | "job";

export type JobNote = {
  id: string;
  scope: NoteScope;
  time: string;
  text: string;
};

export type UsedMaterial = {
  id: string;
  item: string;
  quantity: number;
  time: string;
};

export type MaterialRequest = {
  id: string;
  item: string;
  quantity: number;
  urgency: string;
  deliverTo: string;
  note: string;
  time: string;
};

export type ExtraSorLine = {
  code: string;
  description: string;
  unit: string;
  quantity: number;
};

export type JobNoteValues = { scope: NoteScope; text: string };

export type MaterialRequestValues = {
  item: string;
  quantity: string;
  urgency: string;
  deliverTo: string;
  note: string;
};

export type QuantityValues = { quantity: string };

export type VanStockLine = {
  item: string;
  inVan: number;
  // How full the van is for this item, from 0 to 100
  level: number;
  tone: "default" | "warning" | "danger";
};

export type DeviceSetting = {
  id: string;
  title: string;
  description: string;
  isOn: boolean;
};

export type OperativeJobActionsMenuProps = {
  job: Job;
};

export type OperativeJobListCardProps = {
  job: Job;
  // "today" is the formal layout of the jobs to do today
  variant?: OperativeJobsVariant;
  // Position in the list, shown on the "today" layout
  number?: number;
};

export type OperativeJobsVariant = "default" | "today";

export type OperativeJobsSectionProps = {
  title: string;
  icon: LucideIcon;
  // Shown when the section has no jobs
  emptyText: string;
  variant?: OperativeJobsVariant;
  jobs: Job[];
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  isLoading: boolean;
  isFetching: boolean;
};

export type OperativeJobVisitCardProps = {
  visit: JobVisitResponseData;
  // The job the visit belongs to, used in the address of the visit
  jobId: string;
};

export type JobVisitsProps = {
  jobId: string;
};

export type OperativeJobVisitDetailProps = {
  visitId: string;
};

export type JobWorkspaceProps = {
  job: OperativeJob;
  // The job read from the API, shown above the visit
  jobId: string;
  // The visit read from the API, shown above the tabs
  visitId: string;
};

export type OperativeJobInfoProps = {
  jobId: string;
};

export type OperativeGangMembersProps = {
  gangId: string | undefined;
};

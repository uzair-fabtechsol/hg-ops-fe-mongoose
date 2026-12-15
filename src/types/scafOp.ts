import type { PhotoPreview } from "@/types/ui"; // TYPES
// A live scaffold of the gang that has a 7-day inspection to do
export type ScafOpInspectionScaffold = {
  id: string;
  address: string;
  lastInspected: string;
  dueDate: string;
  // Days until the inspection is due, negative when it is overdue
  daysUntilDue: number;
  // The Controller has chosen this inspector for the scaffold
  allocatedTo?: string;
  // A report was sent and the Controller has not marked it yet
  hasPendingReport: boolean;
};

export type ScafOpInspectionAnswer = "yes" | "no";

export type ScafOpInspectionValues = {
  // One answer per question, in the order of INSPECTION_CHECKS
  answers: ScafOpInspectionAnswer[];
  findings: string;
  inspector: string;
  tagPhotos: PhotoPreview[];
  otherPhotos: PhotoPreview[];
};

// A member of the gang, who clocks in and out on their own device
export type ScafOpGangMember = {
  name: string;
  clockedInAt: string | null;
  clockedOutAt: string | null;
  // The job the person is on right now, if any
  onJobRef: string | null;
};

// Time the gang spent on one job
export type ScafOpLabourRow = {
  jobRef: string;
  address: string;
  startedAt: string;
  // Null while the job is still open
  endedAt: string | null;
  minutes: number;
  isClosed: boolean;
};

export type ScafOpJobKind = "erect" | "dismantle";

export type ScafOpJobState = "sched" | "live" | "paused" | "finished" | "done";

// One scaffold job of the gang for the day
export type ScafOpJob = {
  id: string;
  address: string;
  kind: ScafOpJobKind;
  client: string;
  slot: string;
  state: ScafOpJobState;
};

// DIVIDER Scaffold job run ------------------------------------------------

// A part of the work that is counted, for example lifts erected
export type ScafOpPlannedItem = {
  name: string;
  unit: string;
  planned: number;
};

// What the detail of a job shows on top of its row in the list
export type ScafOpJobDetail = {
  id: string;
  roofingJob: string;
  access: string;
  spec: string;
  items: ScafOpPlannedItem[];
};

export type ScafOpRunStep =
  "detail" | "safety" | "blocked" | "work" | "finish" | "handover" | "file";

export type ScafOpWorkTab = "work" | "photos" | "materials";

export type ScafOpMaterialEntry = {
  id: string;
  item: string;
  quantity: number;
  time: string;
  // Only for a request to the Controller
  urgency?: string;
};

export type ScafOpLogEntry = {
  time: string;
  action: string;
  detail: string;
};

// What the gang has done on the job so far, to check before it is finished
export type ScafOpRunProgress = {
  completionPhotos: number;
  beforePhotos: number;
  afterPhotos: number;
  materialsUsed: number;
  materialsRequested: number;
};

export type ScafOpSignOff = {
  by: string;
  client: string;
  time: string;
  note: string;
  checks: string[];
  hasTagPhoto: boolean;
};

// One inspection report of a scaffold, shown in the job file
export type ScafOpFileInspection = {
  reportId: string;
  by: string;
  time: string;
  result: "pass" | "fail" | "review";
  findings: string;
  isHandover: boolean;
};

export type ScafOpInspectionStatus = {
  lastInspected: string;
  nextDue: string;
  result: string;
};

export type JobHandoverValues = {
  // The checks that are ticked
  ticked: string[];
  note: string;
  by: string;
  client: string;
  isSigned: boolean;
  // The name of the photo of the tag, empty until one is added
  tagPhoto: string[];
};

export type JobMaterialsValues = {
  mode: "used" | "request";
  item: string;
  quantity: string;
  urgency: string;
  note: string;
};

export type JobSafetyAnswer = "yes" | "no" | "";

export type JobSafetyValues = {
  // One answer per question, in the order of the questions
  answers: JobSafetyAnswer[];
};

export type WorkQuantityValues = { quantity: string };

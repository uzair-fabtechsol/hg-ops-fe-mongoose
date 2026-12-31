import type { VanStock } from "@/response-types/vanStockResponseType";
import type { z } from "zod";
import type { Control } from "react-hook-form";
import type { COMPLETE_VISIT_SCHEMA } from "@/constants/operativeJob";
import type { GangAssignment } from "@/response-types/gangResponseType";
import type {
  JobVisitSorLine,
  JobVisitGangSnapshot,
  JobVisitLeaderNote,
  JobVisitVariation,
  JobVisitMaterialUsed,
  JobVisitMethodStatement,
  JobVisitResponseData,
  JobVisitRiskAssessment,
} from "@/response-types/jobVisitResponseType";
import type { Job } from "@/response-types/jobResponseType";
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
};

export type PhotoKind = "before" | "after";

export type JobPhoto = {
  id: string;
  url: string;
  kind: string;
  label: string;
};

export type LeaderNoteValues = {
  title: string;
  description: string;
  // The URLs of the images already on the note that are kept
  keptImages: string[];
  // The new files chosen on the device. They are uploaded when the note is saved
  images: File[];
};

export type JobVariationsTabProps = {
  visitId: string;
};

export type JobLeaderNotesTabProps = {
  visitId: string;
};

export type LeaderNoteCardProps = {
  leaderNote: JobVisitLeaderNote;
  // Set only for the leader of the gang, while the timer is started
  onEdit?: (leaderNote: JobVisitLeaderNote) => void;
  onDelete?: (leaderNote: JobVisitLeaderNote) => void;
};

export type LeaderNoteDialogProps = {
  open: boolean;
  // Set to change a note: the dialog opens with its values
  note?: JobVisitLeaderNote;
  onClose: () => void;
  onSubmit: (values: LeaderNoteValues) => void;
  isPending: boolean;
};

export type VariationValues = {
  title: string;
  description: string;
  // The URLs of the images already on the variation that are kept
  keptImages: string[];
  // The new files chosen on the device. They are uploaded when the variation is saved
  images: File[];
};

export type VariationDialogProps = {
  visitId: string;
  // Set to change a variation: the dialog opens with its values
  variation?: JobVisitVariation;
  onClose: () => void;
};

export type BeforePhotosValues = {
  // The new files chosen on the device. They are uploaded when the photos are saved
  photos: File[];
};

export type JobBeforePhotosTabProps = {
  visitId: string;
};

export type BeforePhotosDialogProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: BeforePhotosValues) => void;
  isPending: boolean;
  // How many more photos the visit can take
  maxPhotos: number;
};

export type AfterPhotosValues = {
  // The new files chosen on the device. They are uploaded when the photos are saved
  photos: File[];
};

export type JobAfterPhotosTabProps = {
  visitId: string;
};

export type AfterPhotosDialogProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: AfterPhotosValues) => void;
  isPending: boolean;
  // How many more photos the visit can take
  maxPhotos: number;
};

export type VisitSummaryValues = {
  summary: string;
};

export type VisitSummaryCardProps = {
  visitId: string;
};

export type VisitSummaryDialogProps = {
  open: boolean;
  // The saved summary when it is changed, undefined when it is added
  summary: string | null;
  onClose: () => void;
  onSubmit: (values: VisitSummaryValues) => void;
  isPending: boolean;
};

export type QuantityValues = { quantity: string };

export type JobSorTabProps = { visitId: string };

export type SorListDialogProps = {
  visitId: string;
  canAdd: boolean;
  onClose: () => void;
};

export type SorQuantityDialogProps = {
  visitId: string;
  line: JobVisitSorLine;
  onClose: () => void;
};

export type DeviceSetting = {
  id: string;
  title: string;
  description: string;
  isOn: boolean;
};

export type OperativeJobListCardProps = {
  job: Job;
};

// Which list the jobs page shows
export type OperativeJobsView = "today" | "all";

export type OperativeJobsSectionProps = {
  // Shown when the list has no jobs
  emptyText: string;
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
  // Set on a visit shown above the list, which looks different from the others
  highlight?: OperativeVisitHighlight;
};

export type OperativeVisitHighlight = "ongoing" | "today";

export type JobVisitsProps = {
  jobId: string;
};

export type OperativeJobVisitDetailProps = {
  visitId: string;
};

export type JobWorkspaceProps = {
  // The job read from the API, shown above the visit
  jobId: string;
  // The visit read from the API, shown above the tabs
  visitId: string;
};

export type OperativeJobInfoProps = {
  jobId: string;
};

export type VisitTimerStatus = "notStarted" | "running" | "paused" | "stopped";

export type PauseTimerValues = {
  reason: string;
};

// The person whose timer a pause applies to, or null for everyone
export type PauseTimerTarget = {
  userId: string | null;
};

export type PauseTimerDialogProps = {
  // The pause to ask a reason for, or null when the dialog is closed
  target: PauseTimerTarget | null;
  onClose: () => void;
  onSubmit: (values: PauseTimerValues) => void;
  isPending: boolean;
};

export type VisitTimerActions = {
  onPause: (userId: string) => void;
  onResume: (userId: string) => void;
  onLeftEarly: (userId: string) => void;
  onStartAll: () => void;
  onPauseAll: () => void;
  onResumeAll: () => void;
  onArrive: () => void;
};

export type OperativeGangMembersProps = {
  // The gang as it was when the visit was created. null on a visit created before the snapshot existed
  gang: JobVisitGangSnapshot | null | undefined;
  isLoading: boolean;
  visit: JobVisitResponseData | undefined;
  now: Date;
  // Only the leader of the gang can change the timers
  canChangeTimers: boolean;
  isTimerPending: boolean;
  actions: VisitTimerActions;
};

export type VisitTimerPanelProps = {
  visit: JobVisitResponseData | undefined;
  isLoading: boolean;
  now: Date;
  // The signed-in person, whose own time is shown big
  userId: string | undefined;
  // The people who can have a timer today
  workingUserIds: string[];
  canChangeTimers: boolean;
  isTimerPending: boolean;
  actions: VisitTimerActions;
};

export type OperativeClockProps = {
  visitId: string;
};

export type VisitTimeSheetCardProps = {
  visit: JobVisitResponseData | undefined;
  now: Date;
};

export type OperativeGangMemberCardProps = {
  assignment: GangAssignment;
  isLeader: boolean;
  // Set only when the signed-in person can change this person's cover
  onChangeCover?: () => void;
};

export type JobRamsTabProps = {
  visitId: string;
};

export type JobMethodStatementsTabProps = {
  visitId: string;
};

export type JobRiskAssessmentsTabProps = {
  visitId: string;
};

export type OperativeRiskAssessmentCardProps = {
  riskAssessment: JobVisitRiskAssessment;
  // Set only for a question the leader added, that is not answered, while the leader can still change it
  onEdit?: (riskAssessment: JobVisitRiskAssessment) => void;
  onDelete?: (riskAssessment: JobVisitRiskAssessment) => void;
  // Set only for the leader of the gang today, on a planned visit
  onAnswer?: (riskAssessment: JobVisitRiskAssessment) => void;
};

export type RiskAssessmentAnswerValues = {
  answer: string;
  // The URLs of the photos already on the answer that are kept
  keptPhotos: string[];
  // The new files chosen on the device. They are uploaded when the answer is saved
  photos: File[];
};

export type RiskAssessmentAnswerDialogProps = {
  // The question to answer
  riskAssessment: JobVisitRiskAssessment;
  onClose: () => void;
  onSubmit: (values: RiskAssessmentAnswerValues) => void;
  isPending: boolean;
};

export type OperativeMethodStatementCardProps = {
  methodStatement: JobVisitMethodStatement;
  // Set only for a step the leader added, while the leader can still change it
  onEdit?: (methodStatement: JobVisitMethodStatement) => void;
  onDelete?: (methodStatement: JobVisitMethodStatement) => void;
};

export type CustomRiskAssessmentValues = {
  hazardTitle: string;
  questionText: string;
  helpText: string;
  isCritical: boolean;
  isPhotoRequired: boolean;
};

export type CustomMethodStatementValues = {
  title: string;
  description: string;
};

export type CustomRiskAssessmentDialogProps = {
  open: boolean;
  // Set to change a question: the dialog opens with its values
  initialValues?: CustomRiskAssessmentValues;
  onClose: () => void;
  onSubmit: (values: CustomRiskAssessmentValues) => void;
  isPending: boolean;
};

export type CustomMethodStatementDialogProps = {
  open: boolean;
  // Set to change a step: the dialog opens with its values
  initialValues?: CustomMethodStatementValues;
  onClose: () => void;
  onSubmit: (values: CustomMethodStatementValues) => void;
  isPending: boolean;
};

export type CompleteVisitValues = z.infer<typeof COMPLETE_VISIT_SCHEMA>;

export type SaveVisitReportButtonProps = {
  visitId: string;
};

export type CompleteVisitDialogProps = {
  visitId: string;
  onClose: () => void;
};

export type VanTopViewProps = {
  // The rows of the current page
  vanStocks: VanStock[];
  // Unknown while the van has no rows
  registrationNumber?: string;
  // Shown in the cargo bay when there are no rows
  emptyText: string;
  isLoading: boolean;
  isLoadingPage: boolean;
};

export type VanCrateProps = {
  vanStock: VanStock;
};

export type JobMaterialsTabProps = {
  visitId: string;
};

export type JobMaterialsUsedProps = {
  materialsUsed: JobVisitMaterialUsed[];
};

export type JobMaterialCardProps = {
  control: Control<MaterialsUsedValues>;
  materialId: string;
  title: string;
  unit: JobVisitMaterialUsed["unit"];
  // Undefined while the count of the van is not loaded
  inVan?: number;
  // Set for a material already on the visit
  recorded?: JobVisitMaterialUsed;
  lastChangedAt?: string;
  isDisabled: boolean;
  error?: string;
};

export type MaterialsUsedValues = {
  // The amount as typed, by material ID
  used: Record<string, string | undefined>;
};

// How far the visit must be before a kind of work, in the order the server asks for it
export type VisitWorkStage = "rams" | "beforePhotos" | "work" | "completion";

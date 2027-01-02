import type {
  JobVisitHistoryEntry,
  JobVisitVariation,
  JobVisitTimeCorrection,
} from "@/response-types/jobVisitResponseType";
import type { LucideIcon } from "lucide-react";

import type {
  ItemsListTone,
  MetricItem,
  StatusBadgeItem,
  TimelineItem,
} from "@/types/ui";

// A line of the agreed price list for a job: what is required, before anything is recorded
export type ProfileData = {
  fullName: string;
  email: string;
  // Role and company shown under the name
  subtitle: string;
  language: string;
  regionalSettings: string;
  // Only for roles that sign in with a code sent to their phone
  mobile?: string;
  // The one email the user always receives, for roles that get one
  fixedNotification?: { title: string; description: string };
  // Only for roles that can choose which view opens first
  defaultView?: string;
  viewOptions?: { value: string; label: string }[];
};

export type ProfileDetailsValues = {
  fullName: string;
  email: string;
  mobile?: string;
};

export type ProfilePasswordValues = {
  currentPassword: string;
  newPassword: string;
};

export type ProfilePreferencesValues = {
  defaultView: string;
};

export type NotificationEntry = {
  id: number;
  title: string;
  description: string;
  time: string;
  icon: LucideIcon;
  tone: ItemsListTone;
  isUnread: boolean;
  // Opens the related item. Without a path the entry has no button.
  action?: { label: string; to?: string };
};

export type SearchGroup = "jobs" | "scaffolds" | "clients" | "credit-notes";

export type SearchResult = {
  group: SearchGroup;
  title: string;
  description: string;
  // Opens the item. Without a path the button does nothing yet.
  to?: string;
};

export type JobHistoryData = {
  id: string;
  address: string;
  client: string;
  gang: string;
  status: StatusBadgeItem;
  timeline: TimelineItem[];
  record: MetricItem[];
};

// Profile of a tablet user, who signs in with an employee ID and has no password to change here
export type TabletProfileData = {
  name: string;
  // Role and company shown under the name
  subtitle: string;
  employeeId: string;
  language: string;
};

// The visit clock: it runs from the start and stops while the job is paused
export type VisitClock = {
  startedAt: number;
  // When the current pause began, empty while the clock runs
  pausedAt: number | null;
  // Time spent paused before the current pause
  pausedMs: number;
};

// One kind of photo a job asks for, for example before, after or completion
export type PhotoKindOption = {
  value: string;
  label: string;
};

export type VisitReportButtonProps = {
  visitId: string;
};

export type VisitTimeCorrectionsProps = {
  corrections: JobVisitTimeCorrection[];
};

export type VisitHistoryProps = { visitId: string };

export type VisitHistoryDetailsProps = { entry: JobVisitHistoryEntry };

// One old or new value of a history change, ready to show
export type VisitHistoryValueData = {
  lines: string[];
  photos: string[];
  fileUrl: string | null;
};

// One changed value of a history entry
export type VisitHistoryLine = {
  key: string;
  label: string;
  from: VisitHistoryValueData;
  to: VisitHistoryValueData;
};

export type VisitHistoryValueProps = {
  value: VisitHistoryValueData;
  title: string;
};

export type VisitVariationCardProps = {
  variation: JobVisitVariation;
  // Each button shows only when its handler is given
  onEdit?: (variation: JobVisitVariation) => void;
  onDelete?: (variation: JobVisitVariation) => void;
  onReject?: (variation: JobVisitVariation) => void;
  onSetPrice?: (variation: JobVisitVariation) => void;
  onSubmitInConnect?: (variation: JobVisitVariation) => void;
  onApprove?: (variation: JobVisitVariation) => void;
  onNeedsNewVisit?: (variation: JobVisitVariation) => void;
  onDoneInVisit?: (variation: JobVisitVariation) => void;
  // How far the variation has got, shown above its details
  progress?: React.ReactNode;
  // More buttons, shown before the ones above
  actions?: React.ReactNode;
};

export type VisitPhotoGridProps = {
  photos: string[];
  // Names the photos, for example "Before photo"
  title: string;
  // Shown when there is no photo
  emptyText: string;
};

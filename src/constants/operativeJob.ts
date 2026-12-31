import type { OperativeJobsView } from "@/types/operative";
import { CalendarDays, Play, type LucideIcon } from "lucide-react";
import { z } from "zod";

import type {
  CompleteJobVisitRequestBody,
  JobVisitTimerEventType,
} from "@/response-types/jobVisitResponseType";
import type {
  AfterPhotosValues,
  BeforePhotosValues,
  VisitSummaryValues,
  LeaderNoteValues,
  VariationValues,
  VisitTimerStatus,
  OperativeVisitHighlight,
} from "@/types/operative";
import type { StatusTone } from "@/types/ui";

// NOTE: the API takes a quantity from 0 to 1000000
export const QUANTITY_SCHEMA = z.object({
  quantity: z
    .string()
    .trim()
    .min(1, "Enter a quantity")
    .refine((value) => Number(value) >= 0, "The quantity cannot be negative")
    .refine((value) => Number(value) <= 1_000_000, "The quantity is too large"),
});

export const JOB_SOR_LINES_PER_PAGE = 10;
// The most SOR lines one request returns, used to read them all for the visit report
export const REPORT_SOR_PAGE_SIZE = 100;

// The most SOR lines the server adds to a visit at once
export const JOB_SOR_LINES_MAX_ADD = 100;

// The tabs of the job workspace, in the order the steps of a visit are done
export const JOB_WORKSPACE_TABS = [
  { value: "clock", label: "Clock" },
  { value: "rams", label: "RAMS" },
  { value: "beforePhotos", label: "Before photos" },
  { value: "afterPhotos", label: "After photos" },
  { value: "summary", label: "Summary" },
  { value: "leaderNotes", label: "Leader notes" },
  { value: "variations", label: "Variations" },
  { value: "sor", label: "SOR" },
  { value: "materials", label: "Materials" },
];

// The tabs inside the RAMS tab
export const JOB_RAMS_TABS = [
  { value: "riskAssessments", label: "Risk Assessments" },
  { value: "methodStatements", label: "Method Statements" },
];

export const RISK_ASSESSMENT_ANSWER_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

// NOTE: the API accepts up to 5 photos per answer, and only these two file types
export const RISK_ASSESSMENT_MAX_PHOTOS = 5;

export const RISK_ASSESSMENT_PHOTO_TYPES = ["image/jpeg", "image/png"];

// The photos are needed only when the question asks for them
export const getRiskAssessmentAnswerSchema = (isPhotoRequired: boolean) =>
  z
    .object({
      answer: z
        .string()
        .refine(
          (value) => value === "yes" || value === "no",
          "Choose yes or no",
        ),
      // The URLs of the saved photos that stay on the answer
      keptPhotos: z.array(z.string().min(1)),
      // The new files, uploaded when the answer is saved
      photos: z
        .array(z.instanceof(File))
        .refine(
          (files) =>
            files.every((file) =>
              RISK_ASSESSMENT_PHOTO_TYPES.includes(file.type),
            ),
          "Only JPEG or PNG photos can be uploaded",
        ),
    })
    .refine(
      (values) =>
        values.keptPhotos.length + values.photos.length <=
        RISK_ASSESSMENT_MAX_PHOTOS,
      {
        path: ["photos"],
        message: `An answer can have at most ${RISK_ASSESSMENT_MAX_PHOTOS} photos`,
      },
    )
    .refine(
      (values) =>
        !isPhotoRequired || values.keptPhotos.length + values.photos.length > 0,
      {
        path: ["photos"],
        message: "This question needs at least one photo",
      },
    );

export const VISIT_OUTCOME_OPTIONS: {
  value: CompleteJobVisitRequestBody["type"];
  label: string;
}[] = [
  { value: "completed", label: "Completed" },
  { value: "temporaryFix", label: "Temporary fix" },
  { value: "variationRequired", label: "Variation required" },
  { value: "scaffoldingRequired", label: "Scaffolding required" },
  { value: "noAccess", label: "No access" },
  { value: "unsafe", label: "Unsafe" },
  { value: "other", label: "Other" },
];

export const COMPLETE_VISIT_SCHEMA = z.object({
  type: z.enum(
    VISIT_OUTCOME_OPTIONS.map(({ value }) => value),
    "Choose the outcome",
  ),
  description: z
    .string()
    .trim()
    .min(1, "Describe the outcome")
    .max(2000, "Use at most 2000 characters"),
});

export const PAUSE_TIMER_SCHEMA = z.object({
  reason: z.string().trim().min(1, "Give a reason for the pause"),
});

export const VISIT_TIMER_STATUS_BADGES: Record<
  VisitTimerStatus,
  { label: string; tone: StatusTone }
> = {
  notStarted: { label: "Not started", tone: "neutral" },
  running: { label: "Running", tone: "success" },
  paused: { label: "Paused", tone: "warning" },
  stopped: { label: "Stopped", tone: "danger" },
};

export const VISIT_TIMER_EVENT_LABELS: Record<JobVisitTimerEventType, string> =
  {
    start: "Started",
    pause: "Paused",
    resume: "Resumed",
    end: "Stopped",
  };

// One colour for each kind of event on a time sheet
export const VISIT_TIMER_EVENT_CLASSES: Record<JobVisitTimerEventType, string> =
  {
    start: "bg-success-soft text-success",
    pause: "bg-warning-soft text-warning",
    resume: "bg-info-soft text-info",
    end: "bg-danger-soft text-destructive",
  };

// A question added to one visit by the leader. The help text is optional
export const CUSTOM_RISK_ASSESSMENT_SCHEMA = z.object({
  hazardTitle: z.string().trim().min(1, "Hazard title is required"),
  questionText: z.string().trim().min(1, "Question text is required"),
  helpText: z.string().trim(),
  isCritical: z.boolean(),
  isPhotoRequired: z.boolean(),
});

// A step added to one visit by the leader. The description is optional
export const CUSTOM_METHOD_STATEMENT_SCHEMA = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim(),
});

export const CUSTOM_RISK_ASSESSMENT_DEFAULTS = {
  hazardTitle: "",
  questionText: "",
  helpText: "",
  isCritical: false,
  isPhotoRequired: false,
};

export const CUSTOM_METHOD_STATEMENT_DEFAULTS = { title: "", description: "" };

// NOTE: the API accepts up to 5 images per note, and only these two file types
export const LEADER_NOTE_MAX_IMAGES = 5;

export const LEADER_NOTE_IMAGE_TYPES = ["image/jpeg", "image/png"];

export const LEADER_NOTE_SCHEMA = z
  .object({
    title: z.string().trim().min(1, "Enter a title"),
    description: z.string().trim().min(1, "Type the note"),
    // The URLs of the saved images that stay on the note
    keptImages: z.array(z.string().min(1)),
    // The new files, uploaded when the note is saved
    images: z
      .array(z.instanceof(File))
      .refine(
        (files) =>
          files.every((file) => LEADER_NOTE_IMAGE_TYPES.includes(file.type)),
        "Only JPEG or PNG images can be uploaded",
      ),
  })
  .refine(
    (values) =>
      values.keptImages.length + values.images.length <= LEADER_NOTE_MAX_IMAGES,
    {
      path: ["images"],
      message: `A note can have at most ${LEADER_NOTE_MAX_IMAGES} images`,
    },
  );

export const LEADER_NOTE_DEFAULTS: LeaderNoteValues = {
  title: "",
  description: "",
  keptImages: [],
  images: [],
};

// NOTE: the API accepts up to 10 variation images, and only these two file types
export const VARIATION_MAX_IMAGES = 10;

export const VARIATION_IMAGE_TYPES = ["image/jpeg", "image/png"];

export const VARIATION_SCHEMA = z
  .object({
    title: z.string().trim().min(1, "Enter a title"),
    description: z.string().trim().min(1, "Describe the extra work"),
    // The URLs of the saved images that stay on the variation
    keptImages: z.array(z.string().min(1)),
    // The new files, uploaded when the variation is saved
    images: z
      .array(z.instanceof(File))
      .refine(
        (files) =>
          files.every((file) => VARIATION_IMAGE_TYPES.includes(file.type)),
        "Only JPEG or PNG images can be uploaded",
      ),
  })
  .refine(
    (values) =>
      values.keptImages.length + values.images.length <= VARIATION_MAX_IMAGES,
    {
      path: ["images"],
      message: `A variation can have at most ${VARIATION_MAX_IMAGES} images`,
    },
  );

export const VARIATION_DEFAULTS: VariationValues = {
  title: "",
  description: "",
  keptImages: [],
  images: [],
};

// NOTE: the API accepts up to 20 before photos per visit, and only these two file types
export const BEFORE_PHOTOS_MAX = 20;

export const BEFORE_PHOTO_TYPES = ["image/jpeg", "image/png"];

export const BEFORE_PHOTOS_SCHEMA = z.object({
  // The new files, uploaded when the photos are saved
  photos: z
    .array(z.instanceof(File))
    .min(1, "Add at least one photo")
    .max(BEFORE_PHOTOS_MAX, `At most ${BEFORE_PHOTOS_MAX} photos can be added`)
    .refine(
      (files) => files.every((file) => BEFORE_PHOTO_TYPES.includes(file.type)),
      "Only JPEG or PNG photos can be uploaded",
    ),
});

export const BEFORE_PHOTOS_DEFAULTS: BeforePhotosValues = { photos: [] };

// NOTE: the API accepts up to 20 after photos per visit, and only these two file types
export const AFTER_PHOTOS_MAX = 20;

export const AFTER_PHOTO_TYPES = ["image/jpeg", "image/png"];

export const AFTER_PHOTOS_SCHEMA = z.object({
  // The new files, uploaded when the photos are saved
  photos: z
    .array(z.instanceof(File))
    .min(1, "Add at least one photo")
    .max(AFTER_PHOTOS_MAX, `At most ${AFTER_PHOTOS_MAX} photos can be added`)
    .refine(
      (files) => files.every((file) => AFTER_PHOTO_TYPES.includes(file.type)),
      "Only JPEG or PNG photos can be uploaded",
    ),
});

export const AFTER_PHOTOS_DEFAULTS: AfterPhotosValues = { photos: [] };

// NOTE: the API takes a summary of 1 to 5000 characters, trimmed
export const VISIT_SUMMARY_MAX = 5000;

export const VISIT_SUMMARY_SCHEMA = z.object({
  summary: z
    .string()
    .trim()
    .min(1, "Write the summary")
    .max(VISIT_SUMMARY_MAX, `At most ${VISIT_SUMMARY_MAX} characters`),
});

export const VISIT_SUMMARY_DEFAULTS: VisitSummaryValues = { summary: "" };

export const OPERATIVE_JOBS_VIEWS: {
  value: OperativeJobsView;
  label: string;
}[] = [
  { value: "today", label: "Today" },
  { value: "all", label: "All jobs" },
];

// The visits shown above the list: their heading and the colours of their card
export const OPERATIVE_VISIT_HIGHLIGHTS: Record<
  OperativeVisitHighlight,
  { label: string; icon: LucideIcon; cardClass: string; labelClass: string }
> = {
  ongoing: {
    label: "Ongoing now",
    icon: Play,
    cardClass: "border-2 border-primary bg-primary/5",
    labelClass: "text-primary",
  },
  today: {
    label: "Today's visit",
    icon: CalendarDays,
    cardClass: "border-2 border-warning bg-warning-soft",
    labelClass: "text-warning",
  },
};

// What the gang has to do on a visit blocked by a "No" answer to a critical question
export const VISIT_BLOCKED_STEP = "Ask the planner to remove the block";

// How often a blocked visit is read again, to see whether the block was removed
export const BLOCKED_VISIT_REFETCH_MS = 30_000;

// How long the dialog shows that the PDF failed before it closes
export const REPORT_FAILED_CLOSE_MS = 500;
// The upload link of the branded PDF is asked for at most twice: one retry
export const REPORT_UPLOAD_URL_RETRIES = 1;

export type SurveyStatus =
  "new" | "draft" | "submitted" | "approved" | "returned";

export type SurveyStatusFilter = "all" | SurveyStatus;

export type SurveyNote = { id: string; time: string; text: string };

export type SurveyWork = { id: string; time: string; text: string };

export type SurveyPhoto = { id: string; url: string; caption: string };

export type SurveySorLine = {
  code: string;
  description: string;
  unit: string;
  quantity: number;
};

export type SurveyVariation = {
  id: string;
  time: string;
  text: string;
  // null when no extra value was entered
  estimate: number | null;
};

export type ScaffoldRequest = {
  ref: string;
  location: string;
  height: string;
  width: string;
};

export type NoteValues = { text: string };

export type SorLineValues = { code: string; quantity: string };

export type VariationValues = { text: string; estimate: string };

export type ScaffoldValues = {
  location: string;
  height: string;
  width: string;
  neededBy: string;
  details: string;
  requirements: string[];
};

export type PhotoCaptionValues = { caption: string };

import type { Hold } from "@/types/controller";

export const HOLD_TYPE_OPTIONS = [
  { value: "extended-hire", label: "Extended hire (approved)" },
  { value: "other-contractor", label: "Other contractor" },
];

export const INITIAL_HOLDS: Hold[] = [
  {
    scaffold: "SC-0385",
    site: "3 Hill Rd",
    type: "extended-hire",
    reason: "Client approved extra works (LBS-48140)",
    until: "6 Nov",
    addedBy: "Controller, 20 Oct",
  },
  {
    scaffold: "SC-0362",
    site: "12 Kirkstall Rd",
    type: "extended-hire",
    reason: "Client approved, facade repair",
    until: "30 Oct",
    addedBy: "Controller, 14 Oct",
  },
  {
    scaffold: "SC-0370",
    site: "17 Kirkgate",
    type: "other-contractor",
    reason: "Glazing contractor still on site",
    until: "Review 27 Oct",
    addedBy: "Controller, 16 Oct",
  },
];

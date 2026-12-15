import type { InspectionRegisterRow } from "@/types/controller";

// Competent inspectors a scaffold inspection can be allocated to
export const INSPECTORS = ["A. Walker", "R. Marsh"];

export const INSPECTION_REGISTER: InspectionRegisterRow[] = [
  {
    scaffold: "SC-0344",
    site: "Mill Lane, Leeds",
    gang: "S2",
    lastInspected: "9 Oct",
    due: "16 Oct",
    daysLeft: -4,
    isDoNotUse: true,
  },
  {
    scaffold: "SC-0362",
    site: "12 Kirkstall Rd, Leeds",
    gang: "S1",
    lastInspected: "13 Oct",
    due: "20 Oct",
    daysLeft: 0,
    hasReportToReview: true,
  },
  {
    scaffold: "SC-0370",
    site: "17 Kirkgate, Leeds",
    gang: "S2",
    lastInspected: "13 Oct",
    due: "20 Oct",
    daysLeft: 0,
    hasReportToReview: true,
  },
  {
    scaffold: "SC-0366",
    site: "8 Water St, Leeds",
    gang: "S1",
    lastInspected: "14 Oct",
    due: "21 Oct",
    daysLeft: 1,
  },
  {
    scaffold: "SC-0358",
    site: "40 Bridge St, Leeds",
    gang: "S2",
    lastInspected: "15 Oct",
    due: "22 Oct",
    daysLeft: 2,
    allocatedTo: "R. Marsh",
  },
  {
    scaffold: "SC-0379",
    site: "9 Cross St, Leeds",
    gang: "S1",
    lastInspected: "16 Oct",
    due: "23 Oct",
    daysLeft: 3,
  },
  {
    scaffold: "SC-0381",
    site: "Unit 4, Dock St, Leeds",
    gang: "S2",
    lastInspected: "16 Oct",
    due: "23 Oct",
    daysLeft: 3,
  },
  {
    scaffold: "SC-0387",
    site: "22 Park Lane, Leeds",
    gang: "S1",
    lastInspected: "20 Oct",
    due: "27 Oct",
    daysLeft: 7,
  },
];

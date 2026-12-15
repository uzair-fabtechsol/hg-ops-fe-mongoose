import type { InspectionReport } from "@/types/controller";

const CHECKLIST = [
  "Base plates and sole boards sound",
  "Standards plumb and braced",
  "Ledgers and transoms secure",
  "Boards complete and fixed",
  "Guard rails and toe boards in place",
  "Ties secure and tested",
  "Ladder access safe and tied",
  "Scaffold tag fitted and dated",
];

const TAG_PHOTO = "/photos/scaffold-tag.svg";

// Builds the checklist, with the given item numbers marked as failed
const buildItems = (failedIndexes: number[] = []) =>
  CHECKLIST.map((question, index) => ({
    question,
    isOk: !failedIndexes.includes(index),
  }));

export const INSPECTION_REPORTS: InspectionReport[] = [
  {
    reportId: "IR-501",
    scaffold: "SC-0362",
    site: "12 Kirkstall Rd, Leeds",
    gang: "S1",
    lastInspection: "13 Oct",
    due: "20 Oct",
    by: "A. Walker",
    time: "08:55",
    items: buildItems(),
    findings: "",
    tagPhoto: TAG_PHOTO,
    photos: ["/photos/scaffold-base.svg", "/photos/scaffold-ties.svg"],
    status: "review",
  },
  {
    reportId: "IR-502",
    scaffold: "SC-0370",
    site: "17 Kirkgate, Leeds",
    gang: "S2",
    lastInspection: "13 Oct",
    due: "20 Oct",
    by: "R. Marsh",
    time: "09:20",
    items: buildItems([3]),
    findings: "Two boards missing on lift 3, north return.",
    tagPhoto: TAG_PHOTO,
    photos: ["/photos/scaffold-front.svg"],
    status: "review",
  },
  {
    reportId: "IR-490",
    scaffold: "SC-0344",
    site: "Mill Lane, Leeds",
    gang: "S2",
    lastInspection: "9 Oct",
    due: "16 Oct",
    by: "R. Marsh",
    time: "9 Oct",
    items: buildItems([0, 4]),
    findings:
      "Corroded base plates and a loose access ladder. Toe board missing on the north return.",
    tagPhoto: TAG_PHOTO,
    photos: [],
    status: "fail",
    reviewedOn: "9 Oct",
  },
];

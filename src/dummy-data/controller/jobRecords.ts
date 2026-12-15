import type { JobRecordRow } from "@/types/controller";

export const JOB_RECORDS: JobRecordRow[] = [
  {
    scaffold: "SC-0387",
    source: "LBS-48213",
    site: "22 Park Lane, LS6",
    stage: "Handed over",
    documents: [
      { label: "Handover certificate", tone: "success" },
      { label: "Strike requested", tone: "warning" },
    ],
  },
  {
    scaffold: "SC-0385",
    source: "LBS-48140",
    site: "3 Hill Rd, LS11",
    stage: "Being erected",
    documents: [],
  },
  {
    scaffold: "SC-0381",
    source: "Standalone",
    site: "Unit 4, Dock St",
    stage: "Live",
    documents: [{ label: "Handover certificate", tone: "success" }],
  },
  {
    scaffold: "SC-0379",
    source: "LBS-48102",
    site: "9 Cross St, LS2",
    stage: "Being struck",
    documents: [
      { label: "Handover certificate", tone: "success" },
      { label: "Strike authorised", tone: "success" },
    ],
  },
  {
    scaffold: "SC-0372",
    source: "LBS-48177",
    site: "14 Hill Top, LS13",
    stage: "Live",
    documents: [
      { label: "Handover certificate", tone: "success" },
      { label: "Strike requested", tone: "warning" },
    ],
  },
  {
    scaffold: "SC-0370",
    source: "LBS-48166",
    site: "17 Kirkgate, LS2",
    stage: "Live",
    documents: [
      { label: "Handover certificate", tone: "success" },
      { label: "Inspection report to review", tone: "warning" },
    ],
  },
  {
    scaffold: "SC-0362",
    source: "LBS-48120",
    site: "12 Kirkstall Rd, LS4",
    stage: "Live",
    documents: [
      { label: "Handover certificate", tone: "success" },
      { label: "Billed WE-16-OCT-2026", tone: "neutral" },
    ],
  },
  {
    scaffold: "SC-0344",
    source: "LBS-48044",
    site: "Mill Lane, LS11",
    stage: "Live",
    documents: [
      { label: "Handover certificate", tone: "success" },
      { label: "Do Not Use", tone: "danger" },
    ],
  },
];

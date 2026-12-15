import type {
  ScafOpFileInspection,
  ScafOpInspectionStatus,
  ScafOpJobDetail,
} from "@/types/scafOp";

// TODO: replace with the details of each job from the API
export const SCAF_OP_JOB_DETAILS: ScafOpJobDetail[] = [
  {
    id: "SC-0379",
    roofingJob: "LBS-48102",
    access: "Rear lane off Cross St, gate code 2290.",
    spec: "Two-lift independent scaffold, front elevation, 9 m",
    items: [
      { name: "Lifts erected", unit: "lifts", planned: 2 },
      { name: "Ties fitted", unit: "no.", planned: 8 },
      { name: "Boards laid", unit: "no.", planned: 24 },
    ],
  },
  {
    id: "SC-0387",
    roofingJob: "LBS-48213",
    access: "Side gate off Park Lane. Park the van on the drive.",
    spec: "Three-lift access scaffold, rear pitch, 8 m, loading bay",
    items: [
      { name: "Lifts erected", unit: "lifts", planned: 3 },
      { name: "Ties fitted", unit: "no.", planned: 12 },
      { name: "Boards laid", unit: "no.", planned: 36 },
      { name: "Toe boards fitted", unit: "no.", planned: 18 },
    ],
  },
  {
    id: "SC-0391",
    roofingJob: "LBS-48190",
    access: "Front access, tenant at home after 4pm.",
    spec: "Two-lift scaffold to strike, front and gable",
    items: [
      { name: "Lifts struck", unit: "lifts", planned: 2 },
      { name: "Boards removed", unit: "no.", planned: 24 },
      { name: "Tubes loaded", unit: "no.", planned: 60 },
    ],
  },
  {
    id: "SC-0398",
    roofingJob: "LBS-48121",
    access: "Pavement licence on the gate, keep one lane clear.",
    spec: "Single-lift shopfront scaffold to strike",
    items: [
      { name: "Lifts struck", unit: "lifts", planned: 1 },
      { name: "Boards removed", unit: "no.", planned: 12 },
      { name: "Tubes loaded", unit: "no.", planned: 30 },
    ],
  },
];

// TODO: replace with the inspection records of each scaffold from the API
export const SCAF_OP_FILE_INSPECTIONS: Record<string, ScafOpFileInspection[]> =
  {
    "SC-0387": [
      {
        reportId: "SI-0409",
        by: "A. Walker",
        time: "20 Oct 11:30",
        result: "pass",
        findings: "All checks OK.",
        isHandover: true,
      },
    ],
  };

export const SCAF_OP_INSPECTION_STATUS: Record<string, ScafOpInspectionStatus> =
  {
    "SC-0387": { lastInspected: "20 Oct", nextDue: "27 Oct", result: "Passed" },
  };

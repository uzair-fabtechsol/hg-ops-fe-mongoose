import type { ScafOpJob } from "@/types/scafOp";

export const SCAF_OP_JOBS_DAY_LABEL = "Gang S1 · Tue 20 Oct 2026";
export const SCAF_OP_JOBS_CREW = ["Walker", "Doyle"];
export const SCAF_OP_JOBS_CLOCKED_IN_AT = "07:42";

// The scaffold that is Do Not Use and must not be worked on
export const SCAF_OP_DO_NOT_USE = {
  id: "SC-0344",
  text: "Mill Lane. Inspection overdue. Do not work on or use.",
  site: "Hill Rd works yard",
  setAt: "set by Controller 19 Oct 2026, 16:20",
  reason: "inspection overdue",
};

// TODO: replace with the jobs of the gang from the API, already in working order
export const SCAF_OP_JOBS: ScafOpJob[] = [
  {
    id: "SC-0379",
    address: "9 Cross St, Leeds",
    kind: "erect",
    client: "Harper Builders",
    slot: "AM",
    state: "done",
  },
  {
    id: "SC-0387",
    address: "22 Park Lane, Leeds",
    kind: "erect",
    client: "Northgate Homes",
    slot: "AM",
    state: "live",
  },
  {
    id: "SC-0391",
    address: "4 Mill Rd, Leeds",
    kind: "dismantle",
    client: "Calder Property",
    slot: "PM",
    state: "sched",
  },
  {
    id: "SC-0398",
    address: "15 Bridge St, Leeds",
    kind: "dismantle",
    client: "Harper Builders",
    slot: "PM",
    state: "sched",
  },
];

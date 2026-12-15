import type { ScafOpGangMember, ScafOpLabourRow } from "@/types/scafOp";

export const SCAF_OP_CLOCK_PLACE = "HQ, Leeds";
export const SCAF_OP_GANG_SIZE = 2;

// TODO: replace with the gang members and their clock times from the API
export const SCAF_OP_GANG_MEMBERS: ScafOpGangMember[] = [
  {
    name: "A. Walker",
    clockedInAt: "07:42",
    clockedOutAt: null,
    onJobRef: "SC-0387",
  },
  {
    name: "K. Doyle",
    clockedInAt: "07:45",
    clockedOutAt: null,
    onJobRef: null,
  },
];

// TODO: replace with the labour time recorded for each job from the API
export const SCAF_OP_LABOUR_ROWS: ScafOpLabourRow[] = [
  {
    jobRef: "SC-0379",
    address: "9 Cross St, Leeds",
    startedAt: "08:05",
    endedAt: "10:20",
    minutes: 135,
    isClosed: true,
  },
  {
    jobRef: "SC-0387",
    address: "22 Park Lane, Leeds",
    startedAt: "10:45",
    endedAt: null,
    minutes: 90,
    isClosed: false,
  },
];

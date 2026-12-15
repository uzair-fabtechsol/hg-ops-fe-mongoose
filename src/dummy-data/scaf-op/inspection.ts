import type { ScafOpInspectionScaffold } from "@/types/scafOp";

export const SCAF_OP_GANG_LABEL = "S1";
export const SCAF_OP_INSPECTOR = "A. Walker";

// TODO: replace with the inspectors on the Administrator list whose qualification is in date
export const SCAF_OP_INSPECTORS = [SCAF_OP_INSPECTOR];

// TODO: replace with the live scaffolds of the gang from the API
export const SCAF_OP_INSPECTION_SCAFFOLDS: ScafOpInspectionScaffold[] = [
  {
    id: "SC-0379",
    address: "9 Cross St, Leeds",
    lastInspected: "16 Oct",
    dueDate: "23 Oct",
    daysUntilDue: 3,
    allocatedTo: SCAF_OP_INSPECTOR,
    hasPendingReport: false,
  },
  {
    id: "SC-0362",
    address: "12 Kirkstall Rd, Leeds",
    lastInspected: "13 Oct",
    dueDate: "20 Oct",
    daysUntilDue: 0,
    hasPendingReport: true,
  },
  {
    id: "SC-0366",
    address: "8 Water St, Leeds",
    lastInspected: "14 Oct",
    dueDate: "21 Oct",
    daysUntilDue: 1,
    hasPendingReport: false,
  },
  {
    id: "SC-0387",
    address: "22 Park Lane, Leeds",
    lastInspected: "20 Oct",
    dueDate: "27 Oct",
    daysUntilDue: 7,
    hasPendingReport: false,
  },
];

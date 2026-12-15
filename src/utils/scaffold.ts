import { SCAFFOLD_DETAILS } from "@/dummy-data/controller/scaffoldDetails";
import { SCAFFOLD_JOBS } from "@/dummy-data/controller/scaffoldJobs";
import type { ScaffoldDetail, ScaffoldJobRow } from "@/types/controller";

// Stages in which the handover certificate exists
const HANDED_OVER_STAGES: ScaffoldJobRow["stage"][] = [
  "handed",
  "live",
  "dismantle",
  "struck",
];

export const hasHandoverCertificate = ({ stage }: ScaffoldJobRow) =>
  HANDED_OVER_STAGES.includes(stage);

// The scaffold from the jobs list with its extra details, or undefined for an unknown scaffold.
// A scaffold without extra details shows empty values.
export const getScaffoldRecord = (
  scaffold: string,
): { job: ScaffoldJobRow; detail: ScaffoldDetail } | undefined => {
  const job = SCAFFOLD_JOBS.find((row) => row.scaffold === scaffold);

  if (!job) return undefined;

  const detail = SCAFFOLD_DETAILS.find((row) => row.scaffold === scaffold) ?? {
    scaffold,
    client: "–",
    type: "Erection",
    priority: "–",
    value: null,
    holds: [],
    inspections: [],
    previousInspections: [],
    history: [],
  };

  return { job, detail };
};

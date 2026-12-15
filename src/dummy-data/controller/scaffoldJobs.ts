import type { JobStage, ScaffoldJobRow } from "@/types/controller";

// Every stage a scaffold moves through, in order
export const JOB_STAGES: { value: JobStage; label: string }[] = [
  { value: "alloc", label: "Allocated" },
  { value: "erect", label: "Erecting" },
  { value: "handed", label: "Handed over" },
  { value: "live", label: "Live" },
  { value: "dismantle", label: "Dismantling" },
  { value: "struck", label: "Struck" },
];

export const GANG_MEMBERS: Record<"S1" | "S2", string[]> = {
  S1: ["A. Walker (lead)", "K. Doyle", "P. Shaw"],
  S2: ["R. Marsh (lead)", "T. Hughes", "L. Ahmed"],
};

// Active jobs at which a gang's workload bar is full
export const GANG_FULL_LOAD = 8;

export const SCAFFOLD_JOBS: ScaffoldJobRow[] = [
  {
    scaffold: "SC-0385",
    source: "LBS-48140",
    site: "3 Hill Rd, Leeds",
    bookedDay: "Tue 20 Oct",
    gang: "S1",
    member: "K. Doyle",
    stage: "erect",
    safety: { kind: "not-inspected" },
  },
  {
    scaffold: "SC-0387",
    source: "LBS-48213",
    site: "22 Park Lane, Leeds",
    gang: "S1",
    member: "A. Walker (lead)",
    stage: "handed",
    safety: { kind: "pass", nextDue: "27 Oct", isDueToday: false },
  },
  {
    scaffold: "SC-0379",
    source: "LBS-48102",
    site: "9 Cross St, Leeds",
    gang: "S1",
    member: "P. Shaw",
    stage: "live",
    safety: { kind: "pass", nextDue: "23 Oct", isDueToday: false },
  },
  {
    scaffold: "SC-0362",
    source: "LBS-48120",
    site: "12 Kirkstall Rd, Leeds",
    gang: "S1",
    member: "A. Walker (lead)",
    stage: "live",
    safety: { kind: "pass", nextDue: "20 Oct", isDueToday: true },
  },
  {
    scaffold: "SC-0366",
    source: "LBS-48077",
    site: "8 Water St, Leeds",
    gang: "S1",
    member: "K. Doyle",
    stage: "dismantle",
    safety: { kind: "pass", nextDue: "21 Oct", isDueToday: false },
  },
  {
    scaffold: "SC-0381",
    site: "Unit 4, Dock St, Leeds",
    gang: "S2",
    member: "T. Hughes",
    stage: "live",
    safety: { kind: "pass", nextDue: "23 Oct", isDueToday: false },
  },
  {
    scaffold: "SC-0370",
    source: "LBS-48166",
    site: "17 Kirkgate, Leeds",
    gang: "S2",
    member: "R. Marsh (lead)",
    stage: "live",
    safety: { kind: "pass", nextDue: "20 Oct", isDueToday: true },
  },
  {
    scaffold: "SC-0344",
    source: "LBS-48044",
    site: "Mill Lane, Leeds",
    gang: "S2",
    member: "L. Ahmed",
    stage: "live",
    safety: { kind: "do-not-use", failedOn: "9 Oct" },
  },
  {
    scaffold: "SC-0368",
    source: "LBS-48236",
    site: "2 Station Rd, Leeds",
    bookedDay: "Tue 20 Oct",
    gang: "S2",
    member: "T. Hughes",
    stage: "erect",
    safety: { kind: "not-inspected" },
  },
];

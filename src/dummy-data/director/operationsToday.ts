import type { JobPipelineRow } from "@/types/director";
import type { ChartSegment, ColorLegendItem, ItemsListItem } from "@/types/ui";

export const JOB_PIPELINE: JobPipelineRow[] = [
  {
    company: "Roofing",
    summary: "50 jobs today · 6 unallocated",
    segments: [
      { label: "Completed", value: 12, tone: "neutral" },
      { label: "Live", value: 5, tone: "success" },
      { label: "Scheduled", value: 33, tone: "primary" },
      { label: "Waiting", value: 4, tone: "warning" },
      { label: "Urgent", value: 2, tone: "danger" },
    ],
  },
  {
    company: "Scaffolding",
    summary: "14 jobs today · 164 unallocated",
    segments: [
      { label: "Completed", value: 5, tone: "neutral" },
      { label: "Live", value: 3, tone: "success" },
      { label: "Scheduled", value: 6, tone: "primary" },
      { label: "Waiting", value: 155, tone: "warning" },
      { label: "Urgent", value: 9, tone: "danger" },
    ],
  },
];

export const JOB_PIPELINE_LEGEND: ColorLegendItem[] = [
  { label: "Completed", tone: "neutral" },
  { label: "Live", tone: "success" },
  { label: "Scheduled", tone: "primary" },
  { label: "Unallocated, waiting", tone: "warning" },
  { label: "Unallocated, urgent", tone: "danger" },
];

export const JOB_HEALTH: ChartSegment[] = [
  { label: "On track", value: 32, tone: "success" },
  { label: "At risk", value: 14, tone: "warning" },
  { label: "Overdue or blocked", value: 6, tone: "danger" },
];

export const ROOFING_LIVE_NOW: ItemsListItem[] = [
  {
    tag: "R1",
    title: "LBS-48190 · 7 Moor Rd, LS6",
    description: "7-day · started 12:10",
    badge: { label: "Live", tone: "success" },
  },
  {
    tag: "R2",
    title: "LBS-48177 · 22 Park Lane, LS6",
    description: "7-day variation · started 13:05",
    badge: { label: "Live", tone: "success" },
  },
  {
    tag: "R4",
    title: "LBS-48201 · 5 Kirk Close, LS8",
    description: "28-day · started 10:40",
    badge: { label: "Live", tone: "success" },
  },
  {
    tag: "R5",
    title: "LBS-48230 · Unit 2 Mill Lane",
    description: "24-hour · started 12:55",
    badge: { label: "Live", tone: "success" },
  },
  {
    tag: "R6",
    title: "LBS-48199 · 18 Bank St, LS2",
    description: "Complaint · running 40 min late",
    badge: { label: "Late", tone: "warning" },
  },
  {
    tag: "R3",
    title: "LBS-48221 · 14 Elm Rd, Leeds",
    description: "RAMS critical failure at 09:31",
    badge: { label: "Blocked", tone: "danger" },
  },
];

export const SCAFFOLDING_LIVE_NOW: ItemsListItem[] = [
  {
    tag: "S1",
    title: "SC-0385 · 3 Hill Rd, LS11",
    description: "Erecting · started 08:00",
    badge: { label: "Live", tone: "success" },
  },
  {
    tag: "S1",
    title: "SC-0381 · Unit 4, Dock St",
    description: "Standalone erection · started 09:30",
    badge: { label: "Live", tone: "success" },
  },
  {
    tag: "S2",
    title: "SC-0379 · 9 Cross St, LS2",
    description: "Striking · authorised 07:45",
    badge: { label: "Live", tone: "success" },
  },
  {
    tag: "S2",
    title: "SC-0344 · Mill Lane",
    description: "Do Not Use · inspection overdue",
    badge: { label: "Blocked", tone: "danger" },
  },
];

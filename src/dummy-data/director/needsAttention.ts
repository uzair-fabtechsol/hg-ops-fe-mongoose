import type {
  ContractPriorityRow,
  ScaffoldInspectionRow,
  WeeklyBillingSummary,
} from "@/types/director";
import type { ItemsListSection, MetricItem } from "@/types/ui";

export const SCAFFOLD_INSPECTION_SUMMARY: MetricItem[] = [
  { label: "Overdue or Do Not Use", value: 1, tone: "danger" },
  { label: "Due today", value: 2, tone: "warning" },
  { label: "Due in 1 day", value: 1, tone: "warning" },
  { label: "Due in 2 days", value: 0, tone: "success" },
  { label: "Due in 3 days", value: 2, tone: "success" },
];

export const SCAFFOLD_INSPECTIONS: ScaffoldInspectionRow[] = [
  {
    scaffold: "SC-0344",
    site: "Mill Lane, Leeds",
    gang: "S2",
    lastInspected: "9 Oct",
    result: "fail",
    nextDue: "16 Oct",
    status: { label: "Do Not Use", tone: "danger" },
  },
  {
    scaffold: "SC-0362",
    site: "12 Kirkstall Rd, Leeds",
    gang: "S1",
    lastInspected: "13 Oct",
    result: "pass",
    nextDue: "20 Oct",
    status: { label: "Due today", tone: "warning" },
  },
  {
    scaffold: "SC-0370",
    site: "17 Kirkgate, Leeds",
    gang: "S2",
    lastInspected: "13 Oct",
    result: "pass",
    nextDue: "20 Oct",
    status: { label: "Due today", tone: "warning" },
  },
  {
    scaffold: "SC-0366",
    site: "8 Water St, Leeds",
    gang: "S1",
    lastInspected: "14 Oct",
    result: "pass",
    nextDue: "21 Oct",
    status: { label: "Due in 1 d", tone: "warning" },
  },
  {
    scaffold: "SC-0379",
    site: "9 Cross St, Leeds",
    gang: "S1",
    lastInspected: "16 Oct",
    result: "pass",
    nextDue: "23 Oct",
    status: { label: "Due in 3 d", tone: "success" },
  },
  {
    scaffold: "SC-0381",
    site: "Unit 4, Dock St, Leeds",
    gang: "S2",
    lastInspected: "16 Oct",
    result: "pass",
    nextDue: "23 Oct",
    status: { label: "Due in 3 d", tone: "success" },
  },
  {
    scaffold: "SC-0387",
    site: "22 Park Lane, Leeds",
    gang: "S1",
    lastInspected: "20 Oct",
    result: "pass",
    nextDue: "27 Oct",
    status: { label: "Due in 7 d", tone: "success" },
  },
];

export const ROOFING_BY_CONTRACT_PRIORITY: ContractPriorityRow[] = [
  {
    category: "24-hour",
    live: 1,
    scheduled: 1,
    unallocated: 1,
    unallocatedTone: "danger",
    overdue: 0,
  },
  {
    category: "Complaint",
    live: 1,
    scheduled: 2,
    unallocated: 1,
    unallocatedTone: "warning",
    overdue: 1,
    overdueTone: "danger",
  },
  {
    category: "7-day",
    live: 2,
    scheduled: 5,
    unallocated: 1,
    unallocatedTone: "warning",
    overdue: 1,
    overdueTone: "danger",
  },
  {
    category: "28-day",
    live: 1,
    scheduled: 3,
    unallocated: 4,
    unallocatedTone: "warning",
    overdue: 2,
    overdueTone: "danger",
  },
  {
    category: "All roofing",
    live: 5,
    scheduled: 11,
    unallocated: 7,
    overdue: 4,
  },
];

export const OVERDUE_AND_DUE_SOON: ItemsListSection[] = [
  {
    title: "Overdue",
    items: [
      {
        tag: "ROOF",
        title: "LBS-48102 · 9 Cross St · 28-day",
        description: "Unallocated",
        badge: { label: "6 days overdue", tone: "danger" },
      },
      {
        tag: "ROOF",
        title: "LBS-48066 · 51 Mill Lane · complaint",
        description: "Waiting for variation",
        badge: { label: "3 days overdue", tone: "danger" },
      },
      {
        tag: "ROOF",
        title: "LBS-48041 · 14 Hill Top · 7-day",
        description: "R1 scheduled",
        badge: { label: "2 days overdue", tone: "danger" },
      },
      {
        tag: "ROOF",
        title: "LBS-48017 · 2 Back Lane · 28-day",
        description: "R6 scheduled",
        badge: { label: "1 day overdue", tone: "danger" },
      },
      {
        tag: "SCAFF",
        title: "EXT-213 · 24 Elm Rd · emergency",
        description: "Unallocated",
        badge: { label: "5 days overdue", tone: "danger" },
      },
      {
        tag: "SCAFF",
        title: "LBS-48228 · 17 Cross St · emergency",
        description: "Unallocated",
        badge: { label: "4 days overdue", tone: "danger" },
      },
    ],
  },
  {
    title: "Due within 48 hours",
    items: [
      {
        tag: "ROOF",
        title: "LBS-48244 · Unit 7, Dock St · 24-hour",
        description: "Unallocated",
        badge: { label: "Today 17:00", tone: "warning" },
      },
      {
        tag: "ROOF",
        title: "LBS-48238 · 8 Chapel Row · complaint",
        description: "Unallocated",
        badge: { label: "Wed 21 Oct", tone: "warning" },
      },
      {
        tag: "ROOF",
        title: "LBS-48140 · 3 Hill Rd · 7-day",
        description: "R5 scheduled",
        badge: { label: "Thu 22 Oct", tone: "warning" },
      },
      {
        tag: "SCAFF",
        title: "LBS-48213 · 22 Park Lane · emergency",
        description: "Unallocated",
        badge: { label: "Today", tone: "warning" },
      },
      {
        tag: "ROOF",
        title: "LBS-48225 · 40 Station Rd · 7-day",
        description: "Unallocated",
        badge: { label: "Mon 26 Oct", tone: "warning" },
      },
    ],
  },
];

export const WEEKLY_BILLING: WeeklyBillingSummary = {
  message: "Batch for the week ending 23 Oct is waiting for approval.",
  amount: "£24,270",
  details: "6 scaffolds · sent by the Scaff-Ops Controller",
};

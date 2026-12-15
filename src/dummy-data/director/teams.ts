import type { OperativeRow } from "@/types/director";
import type { StatusBadgeItem, TeamCardItem } from "@/types/ui";

export const OPERATIVES_SUMMARY: StatusBadgeItem[] = [
  { label: "Working 11", tone: "success" },
  { label: "Travelling or late 4", tone: "warning" },
  { label: "Blocked 3", tone: "danger" },
  { label: "18 operatives", tone: "neutral" },
];

const ON_SITE: StatusBadgeItem = { label: "On site", tone: "success" };
const RAMS_BLOCKED: StatusBadgeItem = {
  label: "Blocked: waiting on RAMS review",
  tone: "danger",
};
const TRAVELLING: StatusBadgeItem = { label: "Travelling", tone: "warning" };
const LATE: StatusBadgeItem = { label: "Late", tone: "warning" };
const ERECTING: StatusBadgeItem = { label: "Erecting", tone: "success" };
const STRIKING: StatusBadgeItem = { label: "Striking", tone: "success" };

export const OPERATIVES: OperativeRow[] = [
  {
    name: "S. Khan",
    role: "Leader",
    gang: "R1",
    status: ON_SITE,
    activeJob: "LBS-48190 · 7 Moor Rd",
    since: "12:10",
  },
  {
    name: "T. Brown",
    gang: "R1",
    status: ON_SITE,
    activeJob: "LBS-48190 · 7 Moor Rd",
    since: "12:10",
  },
  {
    name: "J. Patel",
    role: "Leader",
    gang: "R2",
    status: ON_SITE,
    activeJob: "LBS-48177 · 22 Park Lane",
    since: "13:05",
  },
  {
    name: "M. Evans",
    gang: "R2",
    status: ON_SITE,
    activeJob: "LBS-48177 · 22 Park Lane",
    since: "13:05",
  },
  {
    name: "D. Shaw",
    role: "Leader",
    gang: "R3",
    status: RAMS_BLOCKED,
    activeJob: "LBS-48221 · 14 Elm Rd",
    since: "09:31",
  },
  {
    name: "L. Green",
    gang: "R3",
    status: RAMS_BLOCKED,
    activeJob: "LBS-48221 · 14 Elm Rd",
    since: "09:31",
  },
  {
    name: "P. Ward",
    role: "Leader",
    gang: "R4",
    status: ON_SITE,
    activeJob: "LBS-48201 · 5 Kirk Close",
    since: "10:40",
  },
  {
    name: "N. Ali",
    gang: "R4",
    status: ON_SITE,
    activeJob: "LBS-48201 · 5 Kirk Close",
    since: "10:40",
  },
  {
    name: "C. Hall",
    role: "Leader",
    gang: "R5",
    status: TRAVELLING,
    activeJob: "Next: LBS-48140 · 3 Hill Rd",
    since: "12:50",
  },
  {
    name: "B. Young",
    gang: "R5",
    status: TRAVELLING,
    activeJob: "Next: LBS-48140 · 3 Hill Rd",
    since: "12:50",
  },
  {
    name: "K. Reid",
    role: "Leader",
    gang: "R6",
    status: LATE,
    activeJob: "LBS-48199 · 18 Bank St",
    since: "11:20",
  },
  {
    name: "O. Cole",
    gang: "R6",
    status: LATE,
    activeJob: "LBS-48199 · 18 Bank St",
    since: "11:20",
  },
  {
    name: "A. Walker",
    role: "Lead, inspector",
    gang: "S1",
    status: ERECTING,
    activeJob: "SC-0385 · 3 Hill Rd",
    since: "08:00",
  },
  {
    name: "B. Hughes",
    gang: "S1",
    status: ERECTING,
    activeJob: "SC-0385 · 3 Hill Rd",
    since: "08:00",
  },
  {
    name: "C. Doyle",
    gang: "S1",
    status: ERECTING,
    activeJob: "SC-0381 · Unit 4, Dock St",
    since: "09:30",
  },
  {
    name: "R. Marsh",
    role: "Lead",
    gang: "S2",
    status: STRIKING,
    activeJob: "SC-0379 · 9 Cross St",
    since: "07:50",
  },
  {
    name: "D. Ellis",
    gang: "S2",
    status: STRIKING,
    activeJob: "SC-0379 · 9 Cross St",
    since: "07:50",
  },
  {
    name: "F. Nolan",
    gang: "S2",
    status: { label: "Blocked: Do Not Use", tone: "danger" },
    activeJob: "SC-0344 · Mill Lane",
    since: "07:55",
  },
];

export const TEAMS: TeamCardItem[] = [
  {
    name: "R1",
    status: { label: "Working", tone: "success" },
    members: "S. Khan / T. Brown",
    workload: "7 h planned of 8 h",
    stats: [
      { label: "Jobs today", value: 6 },
      { label: "Completed", value: 4 },
      { label: "Done this month", value: 61 },
      { label: "On time", value: "96%", tone: "success" },
      { label: "Blocked", value: 0 },
    ],
  },
  {
    name: "R2",
    status: { label: "Working", tone: "success" },
    members: "J. Patel / M. Evans",
    workload: "8 h planned of 8 h",
    stats: [
      { label: "Jobs today", value: 7 },
      { label: "Completed", value: 5 },
      { label: "Done this month", value: 66 },
      { label: "On time", value: "98%", tone: "success" },
      { label: "Blocked", value: 0 },
    ],
  },
  {
    name: "R3",
    status: { label: "Blocked by RAMS", tone: "danger" },
    members: "D. Shaw / L. Green",
    workload: "5 h planned of 8 h",
    stats: [
      { label: "Jobs today", value: 5 },
      { label: "Completed", value: 2 },
      { label: "Done this month", value: 48 },
      { label: "On time", value: "81%", tone: "danger" },
      { label: "Blocked", value: 1, tone: "danger" },
    ],
  },
  {
    name: "R4",
    status: { label: "Working", tone: "success" },
    members: "P. Ward / N. Ali",
    workload: "7.5 h planned of 8 h",
    stats: [
      { label: "Jobs today", value: 6 },
      { label: "Completed", value: 4 },
      { label: "Done this month", value: 59 },
      { label: "On time", value: "94%", tone: "success" },
      { label: "Blocked", value: 0 },
    ],
  },
  {
    name: "R5",
    status: { label: "Over capacity", tone: "warning" },
    members: "C. Hall / B. Young",
    workload: "10.5 h planned of 8 h",
    stats: [
      { label: "Jobs today", value: 8 },
      { label: "Completed", value: 4 },
      { label: "Done this month", value: 64 },
      { label: "On time", value: "89%", tone: "warning" },
      { label: "Blocked", value: 0 },
    ],
  },
  {
    name: "R6",
    status: { label: "Running late", tone: "warning" },
    members: "K. Reid / O. Cole",
    workload: "6 h planned of 8 h",
    stats: [
      { label: "Jobs today", value: 6 },
      { label: "Completed", value: 3 },
      { label: "Done this month", value: 52 },
      { label: "On time", value: "86%", tone: "warning" },
      { label: "Blocked", value: 0 },
    ],
  },
  {
    name: "S1",
    status: { label: "Erecting", tone: "success" },
    members: "A. Walker / B. Hughes / C. Doyle",
    workload: "7.5 h planned of 8 h",
    stats: [
      { label: "Jobs today", value: 8 },
      { label: "Completed", value: 3 },
      { label: "Done this month", value: 41 },
      { label: "On time", value: "95%", tone: "success" },
      { label: "Blocked", value: 0 },
    ],
  },
  {
    name: "S2",
    status: { label: "1 task blocked", tone: "danger" },
    members: "R. Marsh / D. Ellis / F. Nolan",
    workload: "5 h planned of 8 h",
    stats: [
      { label: "Jobs today", value: 6 },
      { label: "Completed", value: 2 },
      { label: "Done this month", value: 34 },
      { label: "On time", value: "84%", tone: "danger" },
      { label: "Blocked", value: 1, tone: "danger" },
    ],
  },
];

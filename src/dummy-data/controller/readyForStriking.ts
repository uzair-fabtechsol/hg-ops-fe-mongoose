import type { ReadyForStrikingItem } from "@/types/controller";

const strikePath = (scaffold: string) =>
  `/controller/scaffolds/${scaffold}/strike`;

const authorise = (scaffold: string) => ({
  label: "Authorise strike",
  to: strikePath(scaffold),
  primary: true,
});
const SCHEDULE = { label: "Schedule on board", to: "/controller/erections" };
const VIEW = { label: "View on board", to: "/controller/erections" };

export const READY_FOR_STRIKING: ReadyForStrikingItem[] = [
  {
    title: "SC-0387 · 22 Park Lane, LS6",
    description: "Roofing finished 20 Oct (LBS-48213) · gang S1",
    status: { label: "Needs your authorisation", tone: "danger" },
    action: authorise("SC-0387"),
  },
  {
    title: "SC-0372 · 14 Hill Top, LS13",
    description: "Roofing finished 19 Oct · waiting 2 days",
    status: { label: "Needs your authorisation", tone: "danger" },
    action: authorise("SC-0372"),
  },
  {
    title: "SC-0366 · 8 Water St, LS3",
    description: "Authorised 19 Oct, not yet struck · gang S1 · 1 day overdue",
    status: { label: "Overdue to strike", tone: "danger" },
    action: SCHEDULE,
  },
  {
    title: "SC-0358 · 40 Bridge St, LS1",
    description: "Authorised 20 Oct · booked tomorrow · gang S2",
    status: { label: "Strike required", tone: "danger" },
    action: VIEW,
  },
  {
    title: "SC-0351 · 11 Oak Ave, LS8",
    description: "Authorised 20 Oct · booked Thu 22 Oct · gang S1",
    status: { label: "Strike required", tone: "danger" },
    action: VIEW,
  },
  {
    title: "SC-0379 · 9 Cross St, LS2",
    description: "Authorised 07:45 · gang S2 is striking now",
    status: { label: "Striking now", tone: "warning" },
    action: { label: "Track", to: strikePath("SC-0379") },
  },
  {
    title: "SC-0355 · 2 Station Rd, LS12",
    description: "Roofing finished · on hold: client extended hire to 30 Oct",
    status: { label: "On hold", tone: "neutral" },
    action: { label: "Hold details", to: strikePath("SC-0355") },
  },
];

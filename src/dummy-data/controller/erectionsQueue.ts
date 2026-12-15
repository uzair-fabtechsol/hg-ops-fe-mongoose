import type { ErectionPriority, ErectionQueueRow } from "@/types/controller";

const STREETS = [
  "Park Lane",
  "Hill Rd",
  "Cross St",
  "Elm Rd",
  "Dock St",
  "Mill Lane",
  "Kirkgate",
  "Water St",
  "Station Rd",
  "Oak Ave",
  "Bridge St",
  "Church Lane",
];

const TYPES = [
  "New erection",
  "Alteration",
  "Extension",
  "New erection",
  "Standalone",
];

const TOTAL_REQUESTS = 164;
const EMERGENCY_COUNT = 4;
const URGENT_COUNT = 9;

const PRIORITY_ORDER: Record<ErectionPriority, number> = {
  Emergency: 0,
  Deadline: 1,
  Standard: 2,
};

const getPriority = (index: number): ErectionPriority => {
  if (index < EMERGENCY_COUNT) return "Emergency";
  if (index < URGENT_COUNT) return "Deadline";
  return "Standard";
};

// Sample backlog: emergencies and deadlines first, then the oldest request
export const ERECTIONS_QUEUE: ErectionQueueRow[] = Array.from(
  { length: TOTAL_REQUESTS },
  (_, index) => {
    const type = TYPES[(index * 3) % TYPES.length];

    return {
      priority: getPriority(index),
      request:
        type === "Standalone" ? `EXT-${210 + index}` : `LBS-${48230 - index}`,
      address: `${3 + ((index * 7) % 60)} ${STREETS[index % STREETS.length]}, Leeds`,
      type,
      waitingDays:
        index < URGENT_COUNT
          ? 2 + index
          : 3 + Math.floor((index * 38) / TOTAL_REQUESTS),
    };
  },
).sort(
  (a, b) =>
    PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] ||
    b.waitingDays - a.waitingDays,
);

export const ALLOCATED_THIS_WEEK = { total: 23, s1: 12, s2: 11 };

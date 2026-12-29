import type { PlanningRange } from "@/types/planner";

const DAYS_IN_WEEK = 7;
const SATURDAY = 6;
const SUNDAY = 0;

export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

const isWeekend = (date: Date) =>
  date.getDay() === SATURDAY || date.getDay() === SUNDAY;

// The planner only works Monday to Friday, so a weekend moves to the next Monday
export const toWeekday = (date: Date) => {
  let result = date;

  while (isWeekend(result)) result = addDays(result, 1);

  return result;
};

export const getToday = () => toWeekday(new Date());

export const getWeekStart = (date: Date) =>
  addDays(date, -((date.getDay() + 6) % DAYS_IN_WEEK));

export const isSameWeek = (first: Date, second: Date) =>
  getWeekStart(first).getTime() === getWeekStart(second).getTime();

// Moves one day (skipping weekends), one week or one month forward or back
export const stepDate = (
  date: Date,
  range: PlanningRange,
  direction: 1 | -1,
) => {
  if (range === "week") return addDays(date, direction * DAYS_IN_WEEK);

  if (range === "month") {
    // Day 1 first, so a short month never overflows into the next one
    const firstOfMonth = new Date(
      date.getFullYear(),
      date.getMonth() + direction,
      1,
    );

    return toWeekday(firstOfMonth);
  }

  let next = addDays(date, direction);

  while (isWeekend(next)) next = addDays(next, direction);

  return next;
};

const formatShortMonth = (date: Date) =>
  date.toLocaleDateString("en-GB", { month: "short" });

// For example "19 – 23 Oct 2026", "Tuesday 20 Oct 2026" or "October 2026"
export const formatRangeLabel = (date: Date, range: PlanningRange) => {
  if (range === "month") {
    return date.toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
    });
  }

  if (range === "day") {
    return date.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const monday = getWeekStart(date);
  const friday = addDays(monday, 4);
  const mondayMonth =
    monday.getMonth() === friday.getMonth()
      ? ""
      : ` ${formatShortMonth(monday)}`;

  return `${monday.getDate()}${mondayMonth} – ${friday.getDate()} ${formatShortMonth(friday)} ${friday.getFullYear()}`;
};

export const isSameDay = (first: Date, second: Date) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate();

// Monday to Friday of the week that holds the date
export const getWeekDays = (date: Date) => {
  const monday = getWeekStart(date);

  return Array.from({ length: 5 }, (_, index) => addDays(monday, index));
};

// For example "Tue 20"
export const formatDayLabel = (date: Date) =>
  date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" });

// Value for an <input type="date">, for example "2026-10-27"
export const toInputDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

// Today in UTC as "YYYY-MM-DD". Use it where the server decides what today is.
export const getUtcToday = () => new Date().toISOString().slice(0, 10);

// The date a number of days from today, for an <input type="date">
export const getSuggestedDate = (days: number) =>
  toInputDate(addDays(getToday(), days));

// Turns a date input value like 2026-11-06 into "6 Nov"
export const formatShortDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

// A time of day in both formats, for example "14:05 | 2:05 pm". Every time of day on screen uses it.
export const formatTimeOfDay = (
  date: Date,
  { withSeconds = false, timeZone = undefined as string | undefined } = {},
) => {
  const options: Intl.DateTimeFormatOptions = {
    minute: "2-digit",
    second: withSeconds ? "2-digit" : undefined,
    timeZone,
  };
  const hours24 = date.toLocaleTimeString("en-GB", {
    ...options,
    hour: "2-digit",
    hourCycle: "h23",
  });
  const hours12 = date.toLocaleTimeString("en-GB", {
    ...options,
    hour: "numeric",
    hourCycle: "h12",
  });

  return `${hours24} | ${hours12}`;
};

// The current time, for example "08:14 | 8:14 am"
export const getCurrentTime = () => formatTimeOfDay(new Date());

// A length of time as hours and minutes, for example "2h 05m"
export const formatDuration = (milliseconds: number) => {
  const minutes = Math.max(0, Math.round(milliseconds / 60000));

  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
};

// A time of the day as hours and minutes, or hours, minutes and seconds
export const formatClockTime = (date: Date, withSeconds = false) =>
  formatTimeOfDay(date, { withSeconds });

// A length of time as hours, minutes and seconds, for example "01:05:09"
export const formatVisitClock = (milliseconds: number) => {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
};

// Value for an <input type="time">, for example "07:30"
export const toInputTime = (date: Date) =>
  `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;

// The same day as a saved date and time, at another time such as "07:30", as an ISO date and time
export const withInputTime = (isoDate: string, time: string) =>
  new Date(`${toInputDate(new Date(isoDate))}T${time}`).toISOString();

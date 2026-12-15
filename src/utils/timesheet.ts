import type { Timesheet, TimesheetDay } from "@/types/planner";

// CONSTANTS
const WEEK_DAYS = [
  "Mon 12 Oct",
  "Tue 13 Oct",
  "Wed 14 Oct",
  "Thu 15 Oct",
  "Fri 16 Oct",
];

const SAMPLE_JOBS = [
  "LBS-48177 · 22 Park Lane",
  "LBS-48213 · 22 Park Lane",
  "LBS-48213 · 22 Park Lane",
  "LBS-48140 · 3 Hill Rd",
  "LBS-48102 · 9 Cross St",
];

const SITE_START = 7.5;
const UNPAID_LUNCH = 0.5;

// HELPER FUNCTIONS
const formatClock = (hours: number) => {
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);

  return `${String(wholeHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

// TODO: replace with the real daily site time once the tablet clock data is available
// Spreads the paid hours of the week over the five working days in half hours
export const getSheetDays = ({ paidHours }: Timesheet): TimesheetDay[] => {
  const halfHours = Math.round(paidHours * 2);

  return WEEK_DAYS.map((label, index) => {
    const dayHalfHours =
      Math.floor(halfHours / WEEK_DAYS.length) +
      (index < halfHours % WEEK_DAYS.length ? 1 : 0);
    const paid = dayHalfHours / 2;
    const elapsed = paid + UNPAID_LUNCH;

    return {
      label,
      job: SAMPLE_JOBS[index],
      siteIn: formatClock(SITE_START),
      siteOut: formatClock(SITE_START + elapsed),
      elapsed,
      lunch: UNPAID_LUNCH,
      paid,
      // The last day of the week is already invoiced in the sample data
      invoiced: index === WEEK_DAYS.length - 1,
    };
  });
};

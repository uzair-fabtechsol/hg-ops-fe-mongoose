const MONEY_FORMAT = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

const EXACT_MONEY_FORMAT = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

export const formatMoney = (value: number) => MONEY_FORMAT.format(value);

// Always shows pence, for example £19.50
export const formatExactMoney = (value: number) =>
  EXACT_MONEY_FORMAT.format(value);

// Turns whole pence into pounds, for example 1999 gives 19.99
export const penceToPounds = (pence: number) => pence / 100;

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

// Shows an API date and time as a date, for example "30 Nov 2026"
export const formatDate = (isoDate: string) =>
  DATE_FORMAT.format(new Date(isoDate));

const DATE_TIME_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

// Shows an API date and time with the time, for example "30 Nov 2026, 14:05"
export const formatDateTime = (isoDate: string) =>
  DATE_TIME_FORMAT.format(new Date(isoDate));

const QUANTITY_FORMAT = new Intl.NumberFormat("en-GB", {
  maximumFractionDigits: 3,
});

// Shows a stock quantity, for example "1,250.5"
export const formatQuantity = (quantity: number) =>
  QUANTITY_FORMAT.format(quantity);

const UTC_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

// For an API value that means a day, sent at 00:00 UTC. The day stays the same in every time zone.
export const formatUtcDate = (isoDate: string) =>
  UTC_DATE_FORMAT.format(new Date(isoDate));

// Reads an amount typed by a person, for example "5,200.00" gives 5200
export const parseMoney = (value: string) =>
  parseFloat(value.replace(/[^0-9.]/g, "")) || 0;

// Splits a camel case name into words, for example "roofingPlanner" gives "Roofing Planner"
export const camelToTitleCase = (value: string) =>
  value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());

// Builds up to two initials from a display name, for example "Jane Doe" gives "JD"
export const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

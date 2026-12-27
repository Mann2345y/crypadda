type NumberLike = string | number | null | undefined;

const EMPTY = "N/A";

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const compactDollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});
const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const smallDollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumSignificantDigits: 4,
  maximumSignificantDigits: 4,
});
const signed = new Intl.NumberFormat("en-US", {
  signDisplay: "exceptZero",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function toNumber(value: NumberLike) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

/** 1779096815287 becomes "1.8T" */
export function formatCompact(value: NumberLike) {
  const number = toNumber(value);
  return number === null ? EMPTY : compact.format(number);
}

/** 1779096815287 becomes "$1.8T" */
export function formatCompactDollars(value: NumberLike) {
  const number = toNumber(value);
  return number === null ? EMPTY : compactDollars.format(number);
}

/** Keeps cents on large prices and four significant digits below one dollar. */
export function formatPrice(value: NumberLike) {
  const number = toNumber(value);
  if (number === null) return EMPTY;
  return Math.abs(number) >= 1
    ? dollars.format(number)
    : smallDollars.format(number);
}

/** 1.27 becomes "+1.27%" */
export function formatChange(value: NumberLike) {
  const number = toNumber(value);
  return number === null ? EMPTY : `${signed.format(number)}%`;
}

/** Turns a unix timestamp in seconds into "7 hours ago". */
export function timeAgo(timestamp: number) {
  const seconds = timestamp - Date.now() / 1000;
  const minutes = seconds / 60;
  const hours = minutes / 60;
  if (Math.abs(minutes) < 60) {
    return relativeTime.format(Math.round(minutes), "minute");
  }
  if (Math.abs(hours) < 24) {
    return relativeTime.format(Math.round(hours), "hour");
  }
  return relativeTime.format(Math.round(hours / 24), "day");
}

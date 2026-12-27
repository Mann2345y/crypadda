export const SORT_OPTIONS = [
  { value: "marketCap", label: "Market cap" },
  { value: "price", label: "Price" },
  { value: "24hVolume", label: "24h volume" },
  { value: "change", label: "24h change" },
] as const;

export const TIME_PERIODS = [
  "3h",
  "24h",
  "7d",
  "30d",
  "3m",
  "1y",
  "3y",
  "5y",
] as const;

export type SortBy = (typeof SORT_OPTIONS)[number]["value"];
export type SortOrder = "asc" | "desc";
export type TimePeriod = (typeof TIME_PERIODS)[number];

export const COINS_PER_PAGE = 100;
/** Coinranking refuses offsets above 5000. */
export const MAX_COIN_PAGES = 50;

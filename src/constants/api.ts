import "server-only";
import { z } from "zod";
import {
  COINS_PER_PAGE,
  type SortBy,
  type SortOrder,
  type TimePeriod,
} from "./options";

/**
 * Every external API call the app makes is listed in `API` at the bottom of
 * this file. Run one from any Server Component with:
 *
 *   const { data } = await callApi(API.coins({ page: 2 }));
 *
 * To add a call, describe its response with a schema and add an entry to `API`.
 */

export interface ApiCall<S extends z.ZodType> {
  /** Used in server logs, so failures never print a URL that holds a key. */
  name: string;
  baseUrl: string;
  path: string;
  /** A list is sent as key[]=a&key[]=b. */
  params?: Record<string, string | number | string[] | undefined>;
  /** Read when the call runs, so a missing key fails that call only. */
  auth: () => {
    headers?: Record<string, string>;
    params?: Record<string, string>;
  };
  /** How long the shared server cache may reuse the response, in seconds. */
  revalidate: number;
  schema: S;
}

const MINUTE = 60;
const USD_UUID = "yhjMzLPhuIDl";

function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

/* ---------------------------------- Hosts --------------------------------- */

const COINRANKING = {
  baseUrl: "https://coinranking1.p.rapidapi.com",
  auth: () => ({
    headers: {
      "X-RapidAPI-Key": requireEnv("RAPIDAPI_KEY"),
      "X-RapidAPI-Host": "coinranking1.p.rapidapi.com",
    },
  }),
};

const CRYPTOCOMPARE = {
  baseUrl: "https://min-api.cryptocompare.com",
  auth: () => ({ params: { api_key: requireEnv("CRYPTOCOMPARE_API_KEY") } }),
};

/* -------------------------------- Responses ------------------------------- */

// Coinranking sends most numbers as strings, and null when a value is unknown.
const numeric = z.union([z.string(), z.number()]).nullish();

const statsSchema = z.object({
  totalCoins: numeric,
  totalMarkets: numeric,
  totalExchanges: numeric,
  totalMarketCap: numeric,
  total24hVolume: numeric,
});

const coinSchema = z.object({
  uuid: z.string(),
  name: z.string(),
  symbol: z.string(),
  iconUrl: z.string().nullish(),
  rank: numeric,
  price: numeric,
  marketCap: numeric,
  change: numeric,
  "24hVolume": numeric,
});

const coinDetailSchema = coinSchema.extend({
  description: z.string().nullish(),
  numberOfMarkets: numeric,
  numberOfExchanges: numeric,
  allTimeHigh: z.object({ price: numeric }).nullish(),
  supply: z
    .object({
      confirmed: z.boolean().nullish(),
      total: numeric,
      circulating: numeric,
    })
    .nullish(),
  links: z
    .array(z.object({ name: z.string(), type: z.string(), url: z.string() }))
    .nullish(),
});

const coinListSchema = z
  .object({
    data: z.object({
      stats: z.object({ total: z.number().nullish() }).nullish(),
      coins: z.array(coinSchema),
    }),
  })
  .transform(({ data }) => ({
    coins: data.coins,
    total: data.stats?.total ?? null,
  }));

const coinHistorySchema = z.object({
  change: numeric,
  history: z.array(z.object({ price: numeric, timestamp: z.number() })),
});

const articleSchema = z.object({
  id: z.union([z.string(), z.number()]),
  title: z.string(),
  body: z.string(),
  url: z.string(),
  imageurl: z.string().nullish(),
  published_on: z.number(),
  source_info: z
    .object({ name: z.string().nullish(), img: z.string().nullish() })
    .nullish(),
});

export type Stats = z.infer<typeof statsSchema>;
export type Coin = z.infer<typeof coinSchema>;
export type CoinHistory = z.infer<typeof coinHistorySchema>;
export type Article = z.infer<typeof articleSchema>;

/* -------------------------------- API calls ------------------------------- */

function defineCall<S extends z.ZodType>(call: ApiCall<S>) {
  return call;
}

export const API = {
  stats: () =>
    defineCall({
      ...COINRANKING,
      name: "stats",
      path: "/stats",
      params: { referenceCurrencyUuid: USD_UUID },
      revalidate: 60 * MINUTE,
      schema: z.object({ data: statsSchema }).transform((res) => res.data),
    }),

  coins: ({
    sort = "marketCap",
    order = "desc",
    page = 1,
  }: { sort?: SortBy; order?: SortOrder; page?: number } = {}) =>
    defineCall({
      ...COINRANKING,
      name: "coins",
      path: "/coins",
      params: {
        referenceCurrencyUuid: USD_UUID,
        timePeriod: "24h",
        orderBy: sort,
        orderDirection: order,
        limit: COINS_PER_PAGE,
        offset: (page - 1) * COINS_PER_PAGE,
      },
      revalidate: 15 * MINUTE,
      schema: coinListSchema,
    }),

  coinsById: (ids: string[]) =>
    defineCall({
      ...COINRANKING,
      name: "coinsById",
      path: "/coins",
      params: {
        referenceCurrencyUuid: USD_UUID,
        timePeriod: "24h",
        uuids: ids,
      },
      revalidate: 15 * MINUTE,
      schema: coinListSchema,
    }),

  coin: (id: string) =>
    defineCall({
      ...COINRANKING,
      name: "coin",
      path: `/coin/${encodeURIComponent(id)}`,
      params: { referenceCurrencyUuid: USD_UUID, timePeriod: "24h" },
      revalidate: 15 * MINUTE,
      schema: z
        .object({ data: z.object({ coin: coinDetailSchema }) })
        .transform((res) => res.data.coin),
    }),

  coinHistory: (id: string, timePeriod: TimePeriod) =>
    defineCall({
      ...COINRANKING,
      name: "coinHistory",
      path: `/coin/${encodeURIComponent(id)}/history`,
      params: { referenceCurrencyUuid: USD_UUID, timePeriod },
      revalidate: 15 * MINUTE,
      schema: z
        .object({ data: coinHistorySchema })
        .transform((res) => res.data),
    }),

  /** `category` is a coin symbol such as BTC. Leave it out for all news. */
  news: (category?: string) =>
    defineCall({
      ...CRYPTOCOMPARE,
      name: "news",
      path: "/data/v2/news/",
      params: { categories: category, lang: "EN" },
      revalidate: 30 * MINUTE,
      schema: z
        .object({ Data: z.array(articleSchema) })
        .transform((res) => res.Data),
    }),
};

import "server-only";
import { cache } from "react";
import { API, type Coin } from "@/constants/api";
import { callApi } from "./callApi";

/** The 100 largest coins. Shared within a request, so a page asks only once. */
export const getTopCoins = cache(() => callApi(API.coins()));

/** Only what the search needs, to keep the page light. */
export const toSearchCoins = (coins: Coin[]) =>
  coins.map(({ uuid, name, symbol, iconUrl }) => ({
    uuid,
    name,
    symbol,
    iconUrl,
  }));

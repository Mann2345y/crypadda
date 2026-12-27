import type { Metadata } from "next";
import { API } from "@/constants/api";
import {
  COINS_PER_PAGE,
  MAX_COIN_PAGES,
  SORT_OPTIONS,
} from "@/constants/options";
import { callApi } from "@/lib/callApi";
import { timeAgo } from "@/lib/format";
import { getTopCoins, toSearchCoins } from "@/lib/topCoins";
import CoinSearch from "@/Reusables/CoinSearch";
import CryptoList from "./CryptoList";

export const metadata: Metadata = {
  title: "Cryptocurrency prices",
  description:
    "Cryptocurrency prices in US dollars, with market cap, 24h trading volume and 24h change. Sort the list or search the top 100 coins.",
  // Sorted and later pages count as this one in search results.
  alternates: { canonical: "/crypto" },
};

interface CryptoPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CryptoPage({ searchParams }: CryptoPageProps) {
  const params = await searchParams;

  // Unknown values fall back to the defaults, so the URL can only ever ask
  // for a fixed set of cached responses.
  const sort =
    SORT_OPTIONS.find((option) => option.value === params.sort)?.value ??
    "marketCap";
  const order = params.order === "asc" ? "asc" : "desc";
  const requestedPage = Number(params.page);
  const page =
    Number.isInteger(requestedPage) &&
    requestedPage >= 1 &&
    requestedPage <= MAX_COIN_PAGES
      ? requestedPage
      : 1;

  // One after the other, because the free plan refuses simultaneous calls.
  const top = await getTopCoins();
  const isDefaultView = sort === "marketCap" && order === "desc" && page === 1;
  const { data, updatedAt } = isDefaultView
    ? top
    : await callApi(API.coins({ sort, order, page }));

  const total = data?.total ?? 0;
  const pageCount = Math.max(
    page,
    Math.min(MAX_COIN_PAGES, Math.ceil(total / COINS_PER_PAGE))
  );
  const first = (page - 1) * COINS_PER_PAGE + 1;

  return (
    <div className="w-full px-[5%] pt-6">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-[1.75em] md:text-[2.25em]">Coins</h1>
          {data && data.coins.length > 0 && (
            <p className="mt-2">
              {first} to {first + data.coins.length - 1}
              {total > 0 && ` of ${total.toLocaleString("en-US")}`}
              {updatedAt !== null && `, prices updated ${timeAgo(updatedAt)}`}
            </p>
          )}
        </div>
        {top.data && (
          <CoinSearch
            coins={toSearchCoins(top.data.coins)}
            label="Search the top 100 coins"
            opens="coin"
          />
        )}
      </div>
      <CryptoList
        coins={data?.coins ?? null}
        sort={sort}
        order={order}
        page={page}
        pageCount={pageCount}
      />
    </div>
  );
}

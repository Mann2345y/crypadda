import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { API } from "@/constants/api";
import { SITE_NAME, SITE_URL } from "@/constants/site";
import { callApi } from "@/lib/callApi";
import { formatCompact, formatCompactDollars, timeAgo } from "@/lib/format";
import { getTopCoins, toSearchCoins } from "@/lib/topCoins";
import CoinSearch from "@/Reusables/CoinSearch";
import CoinTable from "@/Reusables/CoinTable";
import LoadError from "@/Reusables/LoadError";
import NewsGrid from "@/Reusables/NewsGrid";
import SectionHeader from "@/Reusables/SectionHeader";
import {
  NewsSkeleton,
  StatsSkeleton,
  TableSkeleton,
} from "@/Reusables/Skeletons";
import Watchlist from "@/Reusables/Watchlist";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Tells search engines what to call the site in their results.
const WEBSITE_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: `${SITE_URL}/`,
});

const HomeSearch = async () => {
  const { data } = await getTopCoins();
  if (!data) return null;
  return (
    <CoinSearch
      coins={toSearchCoins(data.coins)}
      label="Search the top 100 coins"
      opens="coin"
    />
  );
};

const HomeWatchlist = async () => {
  const { data } = await getTopCoins();
  return data && <Watchlist topCoins={data.coins} />;
};

const TopCoins = async () => {
  const { data, updatedAt } = await getTopCoins();
  if (!data) return <LoadError what="coins" />;
  return (
    <>
      <CoinTable coins={data.coins.slice(0, 10)} />
      <p className="mt-3 text-sm">
        Sorted by market cap: the price times the coins in circulation.
        {updatedAt !== null && ` Prices updated ${timeAgo(updatedAt)}.`}
      </p>
    </>
  );
};

const GlobalStats = async () => {
  const { data: stats } = await callApi(API.stats());
  if (!stats) return <LoadError what="market stats" />;

  const items = [
    {
      title: "Total market cap",
      value: formatCompactDollars(stats.totalMarketCap),
    },
    {
      title: "24h trading volume",
      value: formatCompactDollars(stats.total24hVolume),
    },
    { title: "Coins tracked", value: formatCompact(stats.totalCoins) },
    { title: "Exchanges tracked", value: formatCompact(stats.totalExchanges) },
    { title: "Trading pairs", value: formatCompact(stats.totalMarkets) },
  ];

  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-5">
      {items.map((item) => (
        // Five items in two columns: the first one takes a full row on phones.
        <div key={item.title} className="first:col-span-2 md:first:col-span-1">
          <dt className="text-sm text-white/85">{item.title}</dt>
          <dd className="text-xl font-semibold tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
};

const TopNews = async () => {
  const { data: news } = await callApi(API.news());
  if (!news) return <LoadError what="news" />;
  // The News page has the full list, so its link leads to more.
  return <NewsGrid news={news.slice(0, 6)} headline="h3" />;
};

export default async function Home() {
  // Render per request, so a failed call is never baked into a static page.
  // The API responses themselves still come from the shared cache.
  await connection();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: WEBSITE_JSON_LD }}
      />
      <section className="flex w-full flex-col justify-between gap-6 px-[5%] pt-6 pb-8 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-[1.75em] md:text-[2.25em]">
            One stop for all your crypto research
          </h1>
          <p className="mt-2 max-w-[70ch]">
            Prices for the top coins, a chart for each one, and the latest
            crypto news.
          </p>
        </div>
        <div className="min-h-12 shrink-0">
          <Suspense>
            <HomeSearch />
          </Suspense>
        </div>
      </section>

      <section className="w-full bg-brand px-[5%] py-5 text-white">
        <Suspense fallback={<StatsSkeleton />}>
          <GlobalStats />
        </Suspense>
      </section>

      <Suspense>
        <HomeWatchlist />
      </Suspense>

      <section className="mt-10 w-full px-[5%]">
        <SectionHeader
          title="Top cryptocurrencies"
          href="/crypto"
          linkLabel="All coins"
        />
        <div className="mt-2">
          <Suspense fallback={<TableSkeleton />}>
            <TopCoins />
          </Suspense>
        </div>
      </section>

      <section className="mt-20 w-full px-[5%]">
        <SectionHeader
          title="Latest crypto news"
          href="/news"
          linkLabel="All news"
        />
        <Suspense fallback={<NewsSkeleton />}>
          <TopNews />
        </Suspense>
      </section>
    </>
  );
}

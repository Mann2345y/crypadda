import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { API } from "@/constants/api";
import { callApi } from "@/lib/callApi";
import { getTopCoins, toSearchCoins } from "@/lib/topCoins";
import CoinSearch from "@/Reusables/CoinSearch";
import LoadError from "@/Reusables/LoadError";
import NewsGrid from "@/Reusables/NewsGrid";
import { NewsSkeleton } from "@/Reusables/Skeletons";

export const metadata: Metadata = {
  title: "Latest crypto news",
  description:
    "The latest cryptocurrency news from many publishers in one place. Pick a coin to see only the stories about it.",
  // Filtered and longer lists count as this one in search results.
  alternates: { canonical: "/news" },
};

const PAGE_SIZE = 15;

interface NewsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const NewsList = async ({
  category,
  show,
}: {
  category?: string;
  show: number;
}) => {
  const { data: news } = await callApi(API.news(category));
  if (!news) return <LoadError what="news" />;

  const params = new URLSearchParams();
  if (category) params.set("category", category);
  params.set("show", String(show + PAGE_SIZE));

  return (
    <>
      <NewsGrid news={news.slice(0, show)} headline="h2" />
      {news.length > 0 && (
        <div className="mt-8 flex flex-col items-center gap-3">
          <p className="text-sm">
            Showing {Math.min(show, news.length)} of the latest {news.length}{" "}
            stories
          </p>
          {show < news.length && (
            <Link
              href={`/news?${params}`}
              scroll={false}
              className="flex h-12 items-center border-2 border-brand px-6 font-semibold hover:bg-brand hover:text-white"
            >
              Show more
            </Link>
          )}
        </div>
      )}
    </>
  );
};

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const params = await searchParams;

  // Same call as the home page, so it normally comes from the cache.
  const { data } = await getTopCoins();
  const coins = data?.coins ?? [];

  // Only listed coins are accepted, so the URL cannot trigger arbitrary calls.
  // Coins arrive largest first, so a repeated symbol means the larger coin.
  const selected = coins.find((coin) => coin.symbol === params.category);
  const show = Math.max(PAGE_SIZE, Math.floor(Number(params.show)) || 0);

  return (
    <div className="w-full px-[5%] pt-6">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-[1.75em] md:text-[2.25em]">
            Latest {selected?.name ?? "crypto"} news
          </h1>
          {selected && (
            <Link
              href="/news"
              className="mt-1 inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
            >
              Show news for all coins
            </Link>
          )}
        </div>
        {coins.length > 0 && (
          <CoinSearch
            coins={toSearchCoins(coins)}
            label="Find news about a coin"
            opens="news"
          />
        )}
      </div>
      <Suspense key={selected?.symbol ?? ""} fallback={<NewsSkeleton />}>
        <NewsList category={selected?.symbol} show={show} />
      </Suspense>
    </div>
  );
}

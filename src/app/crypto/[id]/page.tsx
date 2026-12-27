import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import HTMLReactParser from "html-react-parser";
import sanitizeHtml from "sanitize-html";
import { API, type CoinHistory } from "@/constants/api";
import { TIME_PERIODS, type TimePeriod } from "@/constants/options";
import { callApi, type ApiResult } from "@/lib/callApi";
import { isCoinId } from "@/lib/coinId";
import {
  formatCompact,
  formatCompactDollars,
  formatPrice,
  timeAgo,
} from "@/lib/format";
import Change from "@/Reusables/Change";
import CoinLogo from "@/Reusables/CoinLogo";
import { BackIcon, ExternalIcon } from "@/Reusables/Icons";
import LineChart from "@/Reusables/LineChart";
import LoadError from "@/Reusables/LoadError";
import { ChartSkeleton } from "@/Reusables/Skeletons";
import WatchButton from "@/Reusables/WatchButton";
import PeriodLinks from "./PeriodLinks";

interface CoinPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const HEADING = "text-[1.5em] md:text-[2em]";

// Link types come as lower-case codes. Any other code gets a capital letter.
const LINK_LABELS: Record<string, string> = {
  bitcointalk: "BitcoinTalk",
  cmc: "CoinMarketCap",
  github: "GitHub",
  "line-messenger": "LINE",
  linkedin: "LinkedIn",
  qq: "QQ",
  "sina-weibo": "Weibo",
  tiktok: "TikTok",
  twitter: "X (Twitter)",
  vkontakte: "VK",
  wechat: "WeChat",
  youtube: "YouTube",
};

const linkLabel = (type: string) =>
  LINK_LABELS[type] ?? type.charAt(0).toUpperCase() + type.slice(1);

// Shared by the page and its metadata within one request.
const getCoin = cache((id: string) => callApi(API.coin(id)));

export async function generateMetadata({
  params,
}: CoinPageProps): Promise<Metadata> {
  const { id } = await params;
  if (!isCoinId(id)) return {};
  const { data: coin } = await getCoin(id);
  if (!coin) return {};
  return {
    title: `${coin.name} (${coin.symbol}) price`,
    description: `${coin.name} price in US dollars, with a price chart, market cap, trading volume and supply.`,
    // Leaves out ?time=, so all chart periods count as one page.
    alternates: { canonical: `/crypto/${id}` },
  };
}

const CoinChart = async ({
  history,
  timePeriod,
}: {
  history: Promise<ApiResult<CoinHistory>>;
  timePeriod: TimePeriod;
}) => {
  const { data: coinHistory } = await history;
  if (!coinHistory) return <LoadError what="the chart for this period" />;
  return <LineChart coinHistory={coinHistory} timePeriod={timePeriod} />;
};

export default async function CoinPage({
  params,
  searchParams,
}: CoinPageProps) {
  const { id } = await params;
  if (!isCoinId(id)) notFound();

  const { time } = await searchParams;
  const selectTime = TIME_PERIODS.find((period) => period === time) ?? "7d";

  // Started before the coin request is awaited, so both run side by side.
  const history = callApi(API.coinHistory(id, selectTime));
  const { data: coin, status, updatedAt } = await getCoin(id);
  if (status === "notFound") notFound();
  if (!coin) return <LoadError what="this coin" />;

  const stats = [
    { title: "Rank", value: coin.rank ?? "N/A" },
    { title: "Market cap", value: formatCompactDollars(coin.marketCap) },
    { title: "24h volume", value: formatCompactDollars(coin["24hVolume"]) },
    {
      title: "All-time high (daily average)",
      value: formatPrice(coin.allTimeHigh?.price),
    },
    { title: "Circulating supply", value: formatCompact(coin.supply?.circulating) },
    { title: "Total supply", value: formatCompact(coin.supply?.total) },
    { title: "Supply confirmed", value: coin.supply?.confirmed ? "Yes" : "No" },
    { title: "Exchanges", value: coin.numberOfExchanges ?? "N/A" },
    { title: "Trading pairs", value: coin.numberOfMarkets ?? "N/A" },
  ];

  return (
    <div className="w-full px-[5%] pt-4">
      <Link
        href="/crypto"
        className="inline-flex min-h-11 items-center gap-1 font-semibold text-brand hover:underline"
      >
        <BackIcon size={14} aria-hidden />
        All coins
      </Link>

      <div className="mt-2 flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <CoinLogo url={coin.iconUrl} large />
          <h1 className="text-[1.75em] md:text-[2.25em]">
            {coin.name} ({coin.symbol})
          </h1>
          <WatchButton id={id} name={coin.name} />
        </div>
        <div className="md:text-right">
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-semibold tabular-nums md:justify-end">
            <span className="text-[2em]">{formatPrice(coin.price)}</span>
            <span>
              <Change value={coin.change} /> in 24h
            </span>
          </p>
          {updatedAt !== null && (
            <p className="mt-1 text-sm">Updated {timeAgo(updatedAt)}</p>
          )}
        </div>
      </div>

      <section className="mt-10">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <h2 className={HEADING}>Price chart</h2>
          <PeriodLinks id={id} value={selectTime} />
        </div>
        <Suspense key={selectTime} fallback={<ChartSkeleton />}>
          <CoinChart history={history} timePeriod={selectTime} />
        </Suspense>
      </section>

      <section className="mt-16">
        <h2 className={HEADING}>Statistics</h2>
        <dl className="mt-4 grid grid-cols-1 gap-x-10 md:grid-cols-2 xl:grid-cols-3">
          {stats.map((item) => (
            <div
              key={item.title}
              className="flex min-h-14 items-center justify-between gap-4 border-t border-line py-3"
            >
              <dt>{item.title}</dt>
              <dd className="font-semibold tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {coin.description && (
        <section className="mt-16">
          <h2 className={HEADING}>What is {coin.name}?</h2>
          <div className="mt-4 max-w-[70ch] [&_a]:underline [&_h3]:mt-6 [&_h3]:text-brand [&_p]:my-2.5">
            {HTMLReactParser(sanitizeHtml(coin.description))}
          </div>
        </section>
      )}

      {coin.links && coin.links.length > 0 && (
        <section className="mt-16">
          <h2 className={HEADING}>{coin.name} links</h2>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-1">
            {coin.links.map((link) => (
              <li key={`${link.type}-${link.url}`}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 hover:underline"
                >
                  <span className="text-sm">{linkLabel(link.type)}</span>
                  <span className="font-semibold text-brand">{link.name}</span>
                  <ExternalIcon size={12} aria-hidden className="shrink-0" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

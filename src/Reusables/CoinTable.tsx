"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Coin } from "@/constants/api";
import type { SortBy, SortOrder } from "@/constants/options";
import { formatCompactDollars, formatPrice } from "@/lib/format";
import Change from "./Change";
import CoinLogo from "./CoinLogo";
import { DownIcon, UpIcon } from "./Icons";
import WatchButton from "./WatchButton";

interface Sorting {
  sort: SortBy;
  order: SortOrder;
  onSort: (sort: SortBy) => void;
}

const COLUMNS: { sort: SortBy; label: string; className: string }[] = [
  { sort: "price", label: "Price", className: "" },
  {
    sort: "marketCap",
    label: "Market cap",
    className: "hidden md:table-cell",
  },
  {
    sort: "24hVolume",
    label: "24h volume",
    className: "hidden lg:table-cell",
  },
  { sort: "change", label: "24h change", className: "pl-4" },
];

const HEAD = "py-3 text-sm font-semibold";

interface CoinTableProps {
  coins: Coin[];
  /** Turns the column headings into sort buttons. */
  sorting?: Sorting;
}

const CoinTable = ({ coins, sorting }: CoinTableProps) => {
  const router = useRouter();

  // Lets a mouse click anywhere on the row open the coin. The name stays the
  // only real link, so keyboards and screen readers meet each coin once.
  const openCoin = (event: MouseEvent, id: string) => {
    if ((event.target as Element).closest("a, button")) return;
    if (window.getSelection()?.toString()) return;
    if (event.metaKey || event.ctrlKey) {
      window.open(`/crypto/${id}`, "_blank", "noopener");
    } else {
      router.push(`/crypto/${id}`);
    }
  };

  // Long lists keep their headings in view, just below the nav.
  const head = `${HEAD} ${
    sorting ? "sticky top-16 z-[3] bg-white md:top-[100px]" : ""
  }`;

  return (
    <table className="w-full border-collapse text-sm font-semibold tabular-nums md:text-base">
      <thead>
        <tr className="border-b border-line">
          <th scope="col" className={`${head} w-11`}>
            <span className="sr-only">Watch</span>
          </th>
          <th
            scope="col"
            className={`${head} hidden w-14 text-left md:table-cell`}
          >
            Rank
          </th>
          <th scope="col" className={`${head} text-left`}>
            Name
          </th>
          {COLUMNS.map(({ sort, label, className }) => {
            const active = sorting?.sort === sort;
            const SortIcon = sorting?.order === "asc" ? UpIcon : DownIcon;
            return (
              <th
                key={sort}
                scope="col"
                aria-sort={
                  sorting && active
                    ? sorting.order === "asc"
                      ? "ascending"
                      : "descending"
                    : undefined
                }
                className={`${head} text-right ${className}`}
              >
                {sorting ? (
                  <button
                    type="button"
                    onClick={() => sorting.onSort(sort)}
                    className={`inline-flex min-h-11 items-center gap-1 underline-offset-4 hover:underline ${
                      active ? "text-brand" : ""
                    }`}
                  >
                    {active && <SortIcon size={12} aria-hidden />}
                    {label}
                  </button>
                ) : (
                  label
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {coins.map((item) => (
          <tr
            key={item.uuid}
            onClick={(event) => openCoin(event, item.uuid)}
            className="h-16 cursor-pointer border-b border-line transition-colors duration-150 hover:bg-brand/5 has-[a:focus-visible]:bg-brand/5"
          >
            <td>
              <WatchButton id={item.uuid} name={item.name} />
            </td>
            <td className="hidden font-medium md:table-cell">
              {item.rank ?? "N/A"}
            </td>
            <th scope="row" className="text-left font-semibold">
              <Link
                href={`/crypto/${item.uuid}`}
                prefetch={false}
                className="flex min-h-16 items-center gap-3"
              >
                <CoinLogo url={item.iconUrl} />
                <span>
                  <span className="line-clamp-1 text-brand">{item.name}</span>
                  <span className="block text-xs font-medium">
                    {item.symbol}
                    {/* Market cap has no column of its own on phones. */}
                    <span className="md:hidden">
                      , {formatCompactDollars(item.marketCap)}
                    </span>
                  </span>
                </span>
              </Link>
            </th>
            <td className="text-right">{formatPrice(item.price)}</td>
            <td className="hidden text-right md:table-cell">
              {formatCompactDollars(item.marketCap)}
            </td>
            <td className="hidden text-right lg:table-cell">
              {formatCompactDollars(item["24hVolume"])}
            </td>
            <td className="pl-4 text-right">
              <Change value={item.change} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default CoinTable;

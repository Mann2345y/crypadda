"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Coin } from "@/constants/api";
import CoinLogo from "./CoinLogo";
import { SearchIcon } from "./Icons";

const MAX_RESULTS = 6;

type SearchCoin = Pick<Coin, "uuid" | "name" | "symbol" | "iconUrl">;

interface CoinSearchProps {
  coins: SearchCoin[];
  label: string;
  /** What picking a coin opens: its own page, or its news. */
  opens: "coin" | "news";
}

/** Exact symbol first, then names that start with the term, then the rest. */
const rank = (coin: SearchCoin, term: string) => {
  const name = coin.name.toLowerCase();
  const symbol = coin.symbol.toLowerCase();
  if (symbol === term) return 0;
  if (name.startsWith(term) || symbol.startsWith(term)) return 1;
  return name.includes(term) || symbol.includes(term) ? 2 : -1;
};

const CoinSearch = ({ coins, label, opens }: CoinSearchProps) => {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const hrefFor = (coin: SearchCoin) =>
    opens === "news"
      ? `/news?category=${encodeURIComponent(coin.symbol)}`
      : `/crypto/${coin.uuid}`;

  const term = search.trim().toLowerCase();
  const matches =
    term === ""
      ? []
      : coins
          .map((coin) => ({ coin, rank: rank(coin, term) }))
          .filter((match) => match.rank >= 0)
          .sort((a, b) => a.rank - b.rank)
          .map((match) => match.coin);
  const result = matches.slice(0, MAX_RESULTS);
  const showResults = open && term !== "";

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setSearch("");
      formRef.current?.querySelector("input")?.focus();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const stops = Array.from(
      formRef.current?.querySelectorAll<HTMLElement>("input, a") ?? []
    );
    const current = stops.indexOf(document.activeElement as HTMLElement);
    const next = stops[current + (event.key === "ArrowDown" ? 1 : -1)];
    if (next) {
      event.preventDefault();
      next.focus();
    }
  };

  return (
    <form
      ref={formRef}
      role="search"
      className="relative w-full md:w-[320px]"
      onSubmit={(event) => {
        event.preventDefault();
        if (!result[0]) return;
        router.push(hrefFor(result[0]));
        setSearch("");
      }}
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={onKeyDown}
    >
      <SearchIcon
        size={18}
        aria-hidden
        className="pointer-events-none absolute top-[15px] left-4 text-brand"
      />
      <input
        type="text"
        aria-label={label}
        placeholder={label}
        autoComplete="off"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="h-12 w-full border-2 border-brand bg-white pr-4 pl-11 font-medium placeholder:text-brand"
      />
      <p role="status" className="sr-only">
        {showResults && `${matches.length} coins found`}
      </p>
      {showResults && (
        <div
          // Keeps focus in the field, so the list is still there for the click.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute top-[52px] z-[4] w-full border-2 border-brand bg-white"
        >
          {result.length === 0 ? (
            <p className="p-4 text-sm">
              No match in the top 100.{" "}
              <Link
                href="/crypto"
                // The search stays on screen when this page is already open.
                onClick={() => setSearch("")}
                className="font-semibold text-brand underline"
              >
                Browse all coins
              </Link>
            </p>
          ) : (
            <ul>
              {result.map((coin) => (
                <li key={coin.uuid}>
                  <Link
                    href={hrefFor(coin)}
                    prefetch={false}
                    onClick={() => setSearch("")}
                    className="flex min-h-12 items-center gap-3 px-4 hover:bg-brand/5 focus-visible:bg-brand/5"
                  >
                    <CoinLogo url={coin.iconUrl} />
                    <span className="truncate font-semibold">{coin.name}</span>
                    <span className="ml-auto text-sm">{coin.symbol}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
};

export default CoinSearch;

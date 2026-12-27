"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Coin } from "@/constants/api";
import {
  SORT_OPTIONS,
  type SortBy,
  type SortOrder,
} from "@/constants/options";
import CoinTable from "@/Reusables/CoinTable";
import LoadError from "@/Reusables/LoadError";
import Pagination from "@/Reusables/Pagination";

interface View {
  sort: SortBy;
  order: SortOrder;
  page: number;
}

interface CryptoListProps extends View {
  coins: Coin[] | null;
  pageCount: number;
}

const CryptoList = ({
  coins,
  sort,
  order,
  page,
  pageCount,
}: CryptoListProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  // Shows the new selection at once, while the server fetches that list.
  const [view, setView] = useOptimistic<View>({ sort, order, page });

  const updateView = (change: Partial<View>) => {
    const next = { ...view, ...change };
    window.scrollTo(0, 0);
    startTransition(() => {
      setView(next);
      router.push(
        `/crypto?sort=${next.sort}&order=${next.order}&page=${next.page}`,
        { scroll: false }
      );
    });
  };

  // A new sort starts again from the first page.
  const onSort = (column: SortBy) =>
    updateView({
      sort: column,
      order: column === view.sort && view.order === "desc" ? "asc" : "desc",
      page: 1,
    });

  return (
    <>
      {/* Phones have no room for every column heading, so they get one field. */}
      <label className="mt-6 flex items-center gap-3 font-semibold md:hidden">
        Sort by
        <select
          value={`${view.sort}-${view.order}`}
          onChange={(event) => {
            const [column, direction] = event.target.value.split("-");
            updateView({
              sort: column as SortBy,
              order: direction as SortOrder,
              page: 1,
            });
          }}
          className="h-12 grow border-2 border-brand bg-white px-3 text-base text-brand"
        >
          {SORT_OPTIONS.flatMap(({ value, label }) => [
            <option key={`${value}-desc`} value={`${value}-desc`}>
              {label}, high to low
            </option>,
            <option key={`${value}-asc`} value={`${value}-asc`}>
              {label}, low to high
            </option>,
          ])}
        </select>
      </label>
      <div
        aria-busy={isPending}
        className={`mt-4 transition-opacity duration-200 ${
          isPending ? "opacity-50" : ""
        }`}
      >
        {coins ? (
          <CoinTable
            coins={coins}
            sorting={{ sort: view.sort, order: view.order, onSort }}
          />
        ) : (
          <LoadError what="coins" />
        )}
      </div>
      <Pagination
        currentpage={view.page}
        pageCount={pageCount}
        setCurrentpage={(value) => updateView({ page: value })}
      />
    </>
  );
};

export default CryptoList;

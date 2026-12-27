import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WatchlistState {
  /** Coin ids, oldest first. */
  ids: string[];
  toggle: (id: string) => void;
}

/** Kept in this browser only, there are no accounts. */
export const useWatchlist = create<WatchlistState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set(({ ids }) => ({
          ids: ids.includes(id)
            ? ids.filter((item) => item !== id)
            : [...ids, id],
        })),
    }),
    { name: "crypadda-watchlist" }
  )
);

"use client";

import { useEffect, useState } from "react";
import type { Coin } from "@/constants/api";
import { useWatchlist } from "@/lib/watchlist";
import CoinTable from "./CoinTable";

/** Renders nothing until a coin has been starred. */
const Watchlist = ({ topCoins }: { topCoins: Coin[] }) => {
  const ids = useWatchlist((state) => state.ids);
  const [otherCoins, setOtherCoins] = useState<Coin[]>([]);
  const [failed, setFailed] = useState(false);

  // The page already has the top 100. Only the rest need a request.
  const missing = ids
    .filter((id) => !topCoins.some((coin) => coin.uuid === id))
    .join(",");

  useEffect(() => {
    if (missing === "") return;
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch(`/api/coins?ids=${missing}`, {
          signal: controller.signal,
        });
        // A failed refresh keeps the coins that were already loaded.
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const { coins } = (await response.json()) as { coins: Coin[] };
        setOtherCoins(coins);
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    };
    load();
    return () => controller.abort();
  }, [missing]);

  if (ids.length === 0) return null;

  const coins = [...topCoins, ...otherCoins].filter((coin) =>
    ids.includes(coin.uuid)
  );

  return (
    <section className="mt-10 w-full px-[5%]">
      <h2 className="text-[1.5em] md:text-[2em]">Your watchlist</h2>
      {coins.length > 0 && (
        <div className="mt-2">
          <CoinTable coins={coins} />
        </div>
      )}
      {failed && missing !== "" && (
        <p role="status" className="mt-3 text-sm">
          Some watched coins could not be loaded right now.
        </p>
      )}
    </section>
  );
};

export default Watchlist;

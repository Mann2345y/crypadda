"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  createChart,
  LineSeries,
  type LineData,
  type UTCTimestamp,
} from "lightweight-charts";
import type { CoinHistory } from "@/constants/api";
import type { TimePeriod } from "@/constants/options";
import { formatPrice, toNumber } from "@/lib/format";
import Change from "./Change";

interface LineChartProps {
  coinHistory: CoinHistory;
  timePeriod: TimePeriod;
}

// The API sends newest first and can skip prices. The chart needs ascending,
// unique timestamps, so points are keyed by time and then sorted.
function toPoints(history: CoinHistory["history"]): LineData<UTCTimestamp>[] {
  const prices = new Map<number, number>();
  for (const { price, timestamp } of history) {
    const value = toNumber(price);
    if (value !== null) prices.set(timestamp, value);
  }
  return [...prices]
    .sort(([a], [b]) => a - b)
    .map(([time, value]) => ({ time: time as UTCTimestamp, value }));
}

/** What the line shows, for people who cannot see it. */
function describe(points: LineData<UTCTimestamp>[], timePeriod: TimePeriod) {
  if (points.length === 0) return "No prices for this period.";
  const values = points.map((point) => point.value);
  const low = values.reduce((a, b) => Math.min(a, b));
  const high = values.reduce((a, b) => Math.max(a, b));
  return `Price chart over ${timePeriod}: from ${formatPrice(
    values[0]
  )} to ${formatPrice(values[values.length - 1])}, lowest ${formatPrice(
    low
  )}, highest ${formatPrice(high)}.`;
}

const LineChart = ({ coinHistory, timePeriod }: LineChartProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const points = useMemo(() => toPoints(coinHistory.history), [coinHistory]);

  useEffect(() => {
    if (!containerRef.current) return;

    const lastPrice = points.at(-1)?.value ?? 0;
    const chart = createChart(containerRef.current, {
      autoSize: true,
      layout: {
        textColor: "rgb(80, 80, 80)",
        fontFamily: getComputedStyle(containerRef.current).fontFamily,
      },
      timeScale: { timeVisible: ["3h", "24h", "7d"].includes(timePeriod) },
    });
    const series = chart.addSeries(LineSeries, {
      color: "#3e2b97",
      // The page header has the current price. The last chart point is a little
      // older, so labelling it here would show a second, different one.
      lastValueVisible: false,
      priceLineVisible: false,
      priceFormat: {
        type: "custom",
        formatter: (price: number) => formatPrice(price),
        minMove: lastPrice >= 1 ? 0.01 : 0.00000001,
      },
    });
    series.setData(points);
    chart.timeScale().fitContent();

    return () => chart.remove();
  }, [points, timePeriod]);

  return (
    <>
      <p className="my-4 font-semibold">
        {timePeriod} change: <Change value={coinHistory.change} />
      </p>
      <p className="sr-only">{describe(points, timePeriod)}</p>
      <div ref={containerRef} className="h-[300px] w-full md:h-[500px]" />
      {/* Attribution is required by the lightweight-charts licence. */}
      <p className="mt-2 text-xs">
        Times in UTC. TradingView Lightweight Charts™, Copyright (c) 2025{" "}
        <a
          href="https://www.tradingview.com/"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          TradingView, Inc.
        </a>
      </p>
    </>
  );
};

export default LineChart;

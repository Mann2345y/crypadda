import Link from "next/link";
import { TIME_PERIODS, type TimePeriod } from "@/constants/options";

const PeriodLinks = ({ id, value }: { id: string; value: TimePeriod }) => (
  <nav aria-label="Chart period" className="flex flex-wrap gap-2">
    {TIME_PERIODS.map((period) => {
      const active = period === value;
      return (
        <Link
          key={period}
          href={`/crypto/${id}?time=${period}`}
          // Prefetching would spend an API call on every period.
          prefetch={false}
          scroll={false}
          aria-current={active ? "true" : undefined}
          className={`flex min-h-11 min-w-11 items-center justify-center border-2 border-brand px-3 font-semibold ${
            active ? "bg-brand text-white" : "text-brand hover:bg-brand/5"
          }`}
        >
          {period}
        </Link>
      );
    })}
  </nav>
);

export default PeriodLinks;

const Block = ({ className }: { className: string }) => (
  <div className={`animate-pulse rounded bg-gray-200 ${className}`} />
);

const list = (count: number) => Array.from({ length: count }, (_, i) => i);

export const TitleSkeleton = () => (
  <div className="px-[5%] pt-6 pb-8">
    <Block className="h-10 w-full max-w-[420px]" />
    <Block className="mt-3 h-5 w-full max-w-[560px]" />
  </div>
);

export const TableSkeleton = () => (
  <div role="status" aria-label="Loading">
    {list(10).map((i) => (
      <div key={i} className="flex h-16 items-center border-b border-line">
        <Block className="h-5 w-full" />
      </div>
    ))}
  </div>
);

export const StatsSkeleton = () => (
  <div
    role="status"
    aria-label="Loading"
    className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-5"
  >
    {list(5).map((i) => (
      <div
        key={i}
        className="h-12 animate-pulse rounded bg-white/30 first:col-span-2 md:first:col-span-1"
      />
    ))}
  </div>
);

export const NewsSkeleton = () => (
  <div
    role="status"
    aria-label="Loading"
    className="mt-4 grid grid-cols-1 gap-x-10 md:grid-cols-2 xl:grid-cols-3"
  >
    {list(6).map((i) => (
      <div key={i} className="border-t border-line py-5">
        <Block className="h-20 w-full" />
      </div>
    ))}
  </div>
);

export const ChartSkeleton = () => (
  <div role="status" aria-label="Loading">
    <Block className="my-4 h-6 w-40" />
    <Block className="h-[300px] w-full md:h-[500px]" />
  </div>
);

import {
  StatsSkeleton,
  TableSkeleton,
  TitleSkeleton,
} from "@/Reusables/Skeletons";

export default function Loading() {
  return (
    <>
      <TitleSkeleton />
      <div className="bg-brand px-[5%] py-5">
        <StatsSkeleton />
      </div>
      <div className="mt-10 px-[5%]">
        <TableSkeleton />
      </div>
    </>
  );
}

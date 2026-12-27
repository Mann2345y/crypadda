import { NewsSkeleton, TitleSkeleton } from "@/Reusables/Skeletons";

export default function Loading() {
  return (
    <>
      <TitleSkeleton />
      <div className="px-[5%]">
        <NewsSkeleton />
      </div>
    </>
  );
}

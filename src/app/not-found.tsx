import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[500px] flex-col items-center justify-center px-[5%] text-center">
      <h1>We could not find that page</h1>
      <Link href="/crypto" className="mt-6 font-semibold text-brand underline">
        Browse all coins
      </Link>
    </div>
  );
}

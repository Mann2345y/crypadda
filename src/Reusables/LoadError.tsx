"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

const LoadError = ({ what }: { what: string }) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div
      role="status"
      className="flex w-full flex-wrap items-center justify-center gap-4 py-6 text-center font-semibold"
    >
      <p>Could not load {what} right now.</p>
      {/* Failed calls are never cached, so a refresh asks the provider again. */}
      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => router.refresh())}
        className="min-h-11 border-2 border-current px-5 disabled:opacity-60"
      >
        {isPending ? "Trying again..." : "Try again"}
      </button>
    </div>
  );
};

export default LoadError;

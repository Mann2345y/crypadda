"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[500px] flex-col items-center justify-center px-[5%] text-center">
      <h1>Something went wrong</h1>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 h-[60px] w-[200px] border-3 border-brand font-semibold transition-all duration-250 ease-in hover:bg-brand hover:text-[rgb(230,230,230)]"
      >
        Try again
      </button>
    </div>
  );
}

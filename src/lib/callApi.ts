import "server-only";
import type { z } from "zod";
import type { ApiCall } from "@/constants/api";

export type ApiResult<T> =
  | { status: "success"; data: T; updatedAt: number | null }
  | { status: "fail" | "notFound"; data: null; updatedAt: null };

// Coinranking's free plan refuses calls made in the same second, which happens
// whenever a page needs two of them. Waiting a moment is enough.
const RATE_LIMIT_RETRIES = 2;
const RATE_LIMIT_DELAY_MS = 1200;

/**
 * Runs a call listed in constants/api.ts. It never throws: a failed call comes
 * back with `data: null`, so one broken provider cannot take down a page.
 */
export async function callApi<S extends z.ZodType>(
  call: ApiCall<S>
): Promise<ApiResult<z.infer<S>>> {
  try {
    const auth = call.auth();
    const url = new URL(call.path, call.baseUrl);
    for (const [key, value] of Object.entries({
      ...call.params,
      ...auth.params,
    })) {
      if (Array.isArray(value)) {
        for (const item of value) url.searchParams.append(`${key}[]`, item);
      } else if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }

    const request = () =>
      fetch(url, {
        headers: auth.headers,
        next: { revalidate: call.revalidate },
        signal: AbortSignal.timeout(10_000),
      });

    let response = await request();
    for (let i = 0; i < RATE_LIMIT_RETRIES && response.status === 429; i++) {
      await new Promise((resolve) => setTimeout(resolve, RATE_LIMIT_DELAY_MS));
      response = await request();
    }
    if (response.status === 404) {
      return { status: "notFound", data: null, updatedAt: null };
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const parsed = call.schema.safeParse(await response.json());
    if (!parsed.success) {
      throw new Error(`Unexpected response: ${parsed.error.message}`);
    }

    // The cache keeps the provider's headers, so this is when the data was
    // really fetched, not when it was read from the cache.
    const fetchedAt = Date.parse(response.headers.get("date") ?? "");
    return {
      status: "success",
      data: parsed.data,
      updatedAt: Number.isNaN(fetchedAt) ? null : fetchedAt / 1000,
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.error(`[api] ${call.name} failed: ${reason}`);
    return { status: "fail", data: null, updatedAt: null };
  }
}

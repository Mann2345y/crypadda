import type { NextRequest } from "next/server";
import { API } from "@/constants/api";
import { callApi } from "@/lib/callApi";
import { isCoinId } from "@/lib/coinId";

const MAX_IDS = 50;

/** Prices for watched coins outside the top 100: /api/coins?ids=a,b */
export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "").split(",");
  if (ids.length > MAX_IDS || !ids.every(isCoinId)) {
    return Response.json({ coins: [] }, { status: 400 });
  }
  // Sorted, so the same coins always share one cached response.
  const { data } = await callApi(API.coinsById(ids.toSorted()));
  return Response.json(
    { coins: data?.coins ?? [] },
    { status: data ? 200 : 502 }
  );
}

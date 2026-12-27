import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants/site";
import { getTopCoins } from "@/lib/topCoins";

/** The main pages and the 100 largest coins. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Without the coins, the main pages are still listed.
  const { data } = await getTopCoins();
  const coinPaths = data?.coins.map((coin) => `/crypto/${coin.uuid}`) ?? [];

  return ["/", "/crypto", "/news", ...coinPaths].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}

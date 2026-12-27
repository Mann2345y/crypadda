import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      // Google-Extended lets Gemini use the site. "*" already covers it, but
      // naming it leaves no doubt.
      userAgent: ["*", "Google-Extended"],
      allow: "/",
      // Each chart period is the same page again, and costs an API call.
      disallow: ["/api/", "/crypto/*?time="],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TITLE } from "@/constants/site";

export const alt = SITE_TITLE;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when a link to the site is shared. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: "#3e2b97",
          color: "white",
        }}
      >
        <div style={{ display: "flex", fontSize: 136 }}>{SITE_NAME}</div>
        <div
          style={{
            display: "flex",
            marginTop: 24,
            fontSize: 48,
            color: "#2cf0fd",
          }}
        >
          Crypto prices, charts and news
        </div>
      </div>
    ),
    size
  );
}

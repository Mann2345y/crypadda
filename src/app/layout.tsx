import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Figtree, Poiret_One } from "next/font/google";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/constants/site";
import Footer from "@/Reusables/Footer";
import NavBar from "@/Reusables/NavBar";
import "./globals.css";

// The general font, used for everything except the logo.
const figtree = Figtree({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-figtree",
});
// Only for the CrypAdda name in the nav.
const poiretOne = Poiret_One({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-poiret-one",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  icons: { icon: "/logo.svg" },
  // Next adds each page's own title and description, and opengraph-image.tsx.
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${poiretOne.variable}`}>
      <body>
        <NavBar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}

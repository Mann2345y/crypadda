import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Figtree, Poiret_One } from "next/font/google";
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
  title: { default: "CrypAdda", template: "%s | CrypAdda" },
  description: "Crypto tracker and news app",
  icons: { icon: "/logo.svg" },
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

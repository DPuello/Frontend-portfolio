import "@/styles/globals.css";
import "@/styles/portfolio.css";
import "@/styles/portfolio-motion.css";
import "@/styles/arcade.css";
import "@/styles/coastal.css";

import type { Metadata, Viewport } from "next";

import { profile, type PortfolioLocale } from "./content";

export const documentMetadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: profile.name,
  icons: { icon: "/portfolio/mark.svg" },
};

export const documentViewport: Viewport = {
  themeColor: "#bdebf0",
  colorScheme: "light",
};

export function PortfolioDocument({
  children,
  lang,
}: {
  children: React.ReactNode;
  lang: PortfolioLocale;
}) {
  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  );
}

import type { MetadataRoute } from "next";

import { profile } from "@/components/portfolio/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const en = new URL("/", profile.url).href;
  const es = new URL("/es", profile.url).href;
  const alternates = { languages: { en, es } };
  return [
    { url: en, alternates },
    { url: es, alternates },
  ];
}

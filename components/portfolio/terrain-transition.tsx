import { WorldMap } from "./world-map";

export function TerrainTransition({
  biome = "work",
  locale,
}: {
  locale?: "es" | "en";
  biome?: "work" | "experience" | "about" | "contact";
}) {
  // The village itself is the workshop horizon. Keep the meadow behind the cases.
  return biome === "work" ? null : <WorldMap region={biome} locale={locale} />;
}

"use client";

import { useState } from "react";
import { ActionSummary } from "./action-drawer";
import dynamic from "next/dynamic";
import type { PortfolioLocale } from "./content";

const CareerMap = dynamic(() =>
  import("./career-map").then((module) => module.CareerMap),
);

export function MapDrawer({ locale }: { locale: PortfolioLocale }) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="gesture gesture-train"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <ActionSummary
        kind="train"
        label={
          locale === "es"
            ? "Recorrer mi trayectoria en el mapa"
            : "Explore my career map"
        }
      />
      {open && (
        <div className="gesture-body">
          <CareerMap locale={locale} />
        </div>
      )}
    </details>
  );
}

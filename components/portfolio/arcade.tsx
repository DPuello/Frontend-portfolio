"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { ActionDrawer } from "./action-drawer";
import dynamic from "next/dynamic";
import type { PortfolioLocale } from "./content";

const CareerMap = dynamic(
  () => import("./career-map").then((module) => module.CareerMap),
  { loading: () => <div className="journey-loading" aria-hidden="true" /> },
);

export function MapDrawer({ locale }: { locale: PortfolioLocale }) {
  const [open, setOpen] = useState(false);
  return (
    <ActionDrawer
      id="career-route" kind="train"
      onOpening={() => flushSync(() => setOpen(true))}
      onToggle={(event) => setOpen(event.currentTarget.open)}
        label={
          locale === "es"
            ? "Recorrer mi trayectoria en el mapa"
            : "Explore my career map"
        }
    >
      {open && (
          <CareerMap locale={locale} />
      )}
    </ActionDrawer>
  );
}

"use client";
import { openFrom } from "./navigation";

import { useEffect, useState } from "react";

import { WorldPiece } from "./world-piece";
type ObjectKind = "chest";
export function VoxelObject({
  kind,
  locale,
  target,
}: {
  kind: ObjectKind;
  locale: "es" | "en";
  target?: string;
}) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (!target) return;
    const drawer = document.getElementById(target) as HTMLDetailsElement | null;
    if (!drawer) return;
    const sync = () => setActive(drawer.open);
    sync();
    drawer.addEventListener("toggle", sync);
    return () => drawer.removeEventListener("toggle", sync);
  }, [target]);
  const labels = {
    chest:
      locale === "es"
        ? active
          ? "Cerrar el cofre"
          : "Abrir el cofre"
        : active
          ? "Close the chest"
          : "Open the chest",
  };
  return (
    <button
      type="button"
      className={`voxel-object voxel-object--${kind}${active ? " is-active" : ""}`}
      onClick={(e) => {
        const drawer = target
          ? (document.getElementById(target) as HTMLDetailsElement | null)
          : null;
        if (drawer) {
          openFrom(e.currentTarget, drawer);
        } else setActive(!active);
      }}
      aria-label={labels[kind]}
      aria-controls={target}
      aria-expanded={target ? active : undefined}
      aria-pressed={target ? undefined : active}
    >
      <WorldPiece kind={kind} />
      <span className="voxel-hint">{labels[kind]}</span>
    </button>
  );
}

"use client";

import { useEffect, useState } from "react";

type ObjectKind = "windmill" | "lighthouse" | "chest" | "telescope";

function Block({ className }: { className: string }) {
  return <span className={`voxel-block ${className}`}><i /><i /><i /></span>;
}

export function VoxelObject({ kind, locale, target }: { kind: ObjectKind; locale: "es" | "en"; target?: string }) {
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
    windmill: locale === "es" ? "Girar el molino" : "Turn the windmill",
    lighthouse: locale === "es" ? "Encender el faro" : "Light the lighthouse",
    chest: locale === "es" ? "Abrir el cofre" : "Open the chest",
    telescope: locale === "es" ? "Explorar con el telescopio" : "Look through the telescope",
  };
  return (
    <button type="button" className={`voxel-object voxel-object--${kind}${active ? " is-active" : ""}`} onClick={() => {
      const drawer = target ? document.getElementById(target) as HTMLDetailsElement | null : null;
      if (drawer) {
        const wasOpen = drawer.open;
        drawer.querySelector<HTMLElement>("summary")?.click();
        if (!wasOpen && drawer.open) drawer.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      } else setActive(!active);
    }} aria-label={labels[kind]} aria-controls={target} aria-expanded={target ? active : undefined} aria-pressed={target ? undefined : active}>
      <span className="voxel-ground" />
      {kind === "windmill" && <span className="voxel-model mill"><Block className="mill-base" /><Block className="mill-roof" /><span className="mill-blades"><i /><i /><i /><i /></span></span>}
      {kind === "lighthouse" && <span className="voxel-model lighthouse"><Block className="light-base" /><Block className="light-tower" /><Block className="light-lamp" /><Block className="light-roof" /><span className="light-beam" /></span>}
      {kind === "chest" && <span className="voxel-model chest"><Block className="chest-body" /><span className="chest-lid"><Block className="chest-top" /></span><span className="chest-glow">✦</span></span>}
      {kind === "telescope" && <span className="voxel-model telescope"><Block className="scope-stand" /><span className="scope-head"><Block className="scope-tube" /><Block className="scope-lens" /></span><span className="scope-star">✦</span></span>}
      <span className="voxel-hint">{labels[kind]}</span>
    </button>
  );
}

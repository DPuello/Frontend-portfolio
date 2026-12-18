"use client";

import { useEffect, useRef, type CSSProperties } from "react";

const colors = {
  work: ["#a5d893", "#f4f7ed"],
  experience: ["#f4f7ed", "#dcefd8"],
  about: ["#dcefd8", "#f4f7ed"],
  contact: ["#f4f7ed", "#c7e5da"],
};

export function TerrainTransition({ biome = "work" }: { biome?: keyof typeof colors }) {
  const terrain = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = terrain.current;
    if (!element) return;
    const tiles = Array.from(element.querySelectorAll<HTMLElement>("i"));
    let frame = 0, active = false, previous = -1;
    const update = () => {
      frame = 0;
      const bounds = element.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * .9 - bounds.top) / (innerHeight * .7)));
      if (Math.abs(p - previous) < .002) return;
      previous = p;
      tiles.forEach((tile, index) => {
        const delay = (index % 24) / 24 * .5 + Math.floor(index / 24) * .15;
        const t = Math.max(0, Math.min(1, (p - delay) / .35));
        const eased = t * t * (3 - 2 * t);
        tile.style.setProperty("--tile-progress", `${eased * 100}%`);
        tile.style.setProperty("--lift", `${Math.sin(eased * Math.PI) * 3}px`);
      });
    };
    const schedule = () => { if (active && !frame) frame = requestAnimationFrame(update); };
    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) schedule();
    }, { rootMargin: "100% 0px" });
    observer.observe(element);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return <div ref={terrain} className="terrain-transition" aria-hidden="true"
    style={{ "--terrain-from": colors[biome][0], "--terrain-to": colors[biome][1] } as CSSProperties}>
    {Array.from({ length: 48 }, (_, i) => <i key={i} />)}
  </div>;
}

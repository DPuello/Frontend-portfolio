"use client";

import { useEffect, useRef } from "react";

const tiles = Array.from({ length: 48 }, (_, index) => index);

export function TerrainTransition() {
  const terrain = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = terrain.current;
    if (!element) return;
    let frame = 0;
    let active = false;
    const update = () => {
      frame = 0;
      const bounds = element.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height)));
      element.style.setProperty("--terrain-progress", `${Math.round(progress * 100)}%`);
    };
    const schedule = () => { if (active && !frame) frame = requestAnimationFrame(update); };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) schedule();
    });
    if (observer) observer.observe(element);
    else { active = true; schedule(); }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={terrain} className="terrain-transition" aria-hidden="true">{tiles.map((tile) => <span key={tile} />)}</div>;
}

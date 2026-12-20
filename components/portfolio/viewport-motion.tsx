"use client";
import { installNavigation } from "./navigation";

import { useEffect, type CSSProperties } from "react";

const ridge = [1, 2, 2, 3, 2, 4, 3, 4, 4];
const clusters = ridge.flatMap((height, column) =>
  Array.from({ length: height }, (_, level) => ({
    x: 20 + column * 8.4,
    y: 80 - level * 14 + (column % 2) * 6.5,
    level,
    column,
  })),
);

export function SectionVoxels({
  biome,
}: {
  biome: "work" | "experience" | "about" | "contact";
}) {
  return (
    <div className="section-voxels" data-biome={biome} aria-hidden="true">
      {clusters.map(({ x, y, column, level }) => (
        <span
          className="section-voxel"
          key={`${column}-${level}`}
          style={
            {
              "--pixel-x": `${x}%`,
              "--pixel-y": `${y}%`,
              "--pixel-size": "clamp(26px, 4.4vw, 55px)",
              "--pixel-delay": `${column * -0.43}s`,
              "--pixel-opacity": 0.3 + level * 0.12,
              zIndex: 8 + column - level,
            } as CSSProperties
          }
        >
          <i />
          <i />
          <i />
        </span>
      ))}
    </div>
  );
}

export function ViewportMotion() {
  useEffect(installNavigation, []);
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".portfolio :is(.section-head, .case-card, .archive-card, .experience-list > li, .about-intro, .skills-grid > div, .contact-panel, .section-voxels)",
      ),
    );
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const node = entry.target as HTMLElement;
          node.dataset.viewportMotion = entry.isIntersecting
            ? "inside"
            : entry.boundingClientRect.top < 0
              ? "after"
              : "before";
        }
      },
      { threshold: 0, rootMargin: "0px 0px 52px" },
    );
    function sync() {
      observer.disconnect();
      targets.forEach((node, index) => {
        if (preference.matches) {
          delete node.dataset.viewportMotion;
          return;
        }
        node.style.setProperty("--motion-delay", `${(index % 4) * 42}ms`);
        observer.observe(node);
      });
    }
    sync();
    preference.addEventListener?.("change", sync);
    return () => {
      observer.disconnect();
      preference.removeEventListener?.("change", sync);
      targets.forEach((node) => {
        delete node.dataset.viewportMotion;
        node.style.removeProperty("--motion-delay");
      });
    };
  }, []);
  return null;
}

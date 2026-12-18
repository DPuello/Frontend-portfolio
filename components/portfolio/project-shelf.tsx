"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PortfolioLocale } from "./content";

export function ProjectShelf({
  children,
  locale,
}: {
  children: ReactNode;
  locale: PortfolioLocale;
}) {
  const shelf = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState({ start: true, end: false });
  useEffect(() => {
    const node = shelf.current;
    if (!node) return;
    function sync() {
      if (!node) return;
      const next = {
        start: node.scrollLeft < 2,
        end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 2,
      };
      setBounds((old) =>
        old.start === next.start && old.end === next.end ? old : next,
      );
      node.parentElement?.style.setProperty(
        "--progress",
        String(
          node.scrollLeft / Math.max(1, node.scrollWidth - node.clientWidth),
        ),
      );
    }
    sync();
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(sync) : null;
    observer?.observe(node);
    node.addEventListener("scroll", sync, { passive: true });
    return () => {
      observer?.disconnect();
      node.removeEventListener("scroll", sync);
    };
  }, []);
  function advance(direction: number) {
    const node = shelf.current;
    if (!node || node.children.length < 2) return;
    const stride =
      (node.children[1] as HTMLElement).offsetLeft -
      (node.children[0] as HTMLElement).offsetLeft;
    node.scrollBy({
      left: direction * stride,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <div className="shelf">
      <div className="shelf-actions">
        <span className="shelf-track" aria-hidden="true" />
        <button
          disabled={bounds.start}
          onClick={() => advance(-1)}
          aria-label={
            locale === "es" ? "Proyecto anterior" : "Previous project"
          }
        >
          ◀
        </button>
        <button
          disabled={bounds.end}
          onClick={() => advance(1)}
          aria-label={locale === "es" ? "Proyecto siguiente" : "Next project"}
        >
          ▶
        </button>
      </div>
      <div
        ref={shelf}
        className="archive-grid"
        role="region"
        aria-label={
          locale === "es" ? "Archivo de proyectos" : "Project archive"
        }
      >
        {children}
      </div>
    </div>
  );
}

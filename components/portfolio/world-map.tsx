"use client";

import { useEffect, useRef, useState } from "react";
import type { Region } from "./coastal-model";

export function WorldMap({
  region = "village",
  locale = "es",
}: {
  region?: Region;
  locale?: "es" | "en";
}) {
  const [active, setActive] = useState(false);
  const [travel, setTravel] = useState(false);
  const target =
    region === "experience"
      ? "career-route"
      : region === "about"
        ? "toolkit"
        : undefined;
  const spanish = locale === "es";
  const label =
    region === "experience"
      ? spanish
        ? "Ver trayectoria"
        : "Career journey"
      : region === "about"
        ? spanish
          ? "Herramientas"
          : "Toolkit"
        : spanish
          ? "Luz del faro"
          : "Beacon";
  useEffect(() => {
    if (!target) return;
    const drawer = document.getElementById(target) as HTMLDetailsElement | null;
    if (!drawer) return;
    const sync = () => setActive(drawer.open);
    sync();
    drawer.addEventListener("toggle", sync);
    return () => drawer.removeEventListener("toggle", sync);
  }, [target]);
  function activate() {
    if (!target) {
      setActive((value) => !value);
      return;
    }
    const drawer = document.getElementById(target) as HTMLDetailsElement | null;
    if (!drawer) return;
    const opening = !drawer.open;
    drawer.querySelector("summary")?.click();
    if (opening)
      drawer.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let stopped = false;
    let dispose: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("./coast-view")
          .then(({ mountCoast }) => {
            if (!stopped) dispose = mountCoast(element, region);
          })
          .catch(() => element.classList.add("map-unavailable"));
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(element);
    return () => {
      stopped = true;
      observer.disconnect();
      dispose?.();
    };
  }, [region]);
  return (
    <div
      className={region === "village" ? "world-map" : "landscape"}
      data-region={region}
      data-active={active}
      data-travel={travel}
    >
      <div className="coast-fallback" aria-hidden="true">
        <svg viewBox="0 0 600 190" preserveAspectRatio="none" focusable="false">
          <path
            fill="#82bfaa"
            d="M0 70h40V55h65v16h80V45h53v15h57v16h82V48h70v16h75V40h78v80H0Z"
          />
          <path
            fill="var(--meadow)"
            d="M0 95h90V80h80v14h98V82h189V70h143v120H0Z"
          />
          {[105, 278, 451].map((x, i) => (
            <g key={x} transform={`translate(${x} 118)`}>
              <path fill="#ffe0ac" d="M0 0h50v-34H0Z" />
              <path fill="#874c30" d="M20 0v-20h10V0Z" />
              <path
                fill={i === 2 ? "#236b70" : "#c76437"}
                d="M-5-34v-7H5v-7h12v-6h16v6h12v7h10v7Z"
              />
            </g>
          ))}
        </svg>
      </div>
      <div ref={host} className="world-map-canvas" aria-hidden="true" />
      {region !== "village" && (
        <button
          type="button"
          className="travel-action"
          aria-pressed={travel}
          onClick={() => setTravel((value) => !value)}
        >
          {region === "experience"
            ? spanish
              ? "Tren"
              : "Train"
            : region === "about"
              ? spanish
                ? "Teleférico"
                : "Cable car"
              : spanish
                ? "Velero"
                : "Sailboat"}
          <span aria-hidden="true">{travel ? " ←" : " →"}</span>
        </button>
      )}
      {region !== "village" && (
        <button
          type="button"
          className="landmark-action"
          onClick={activate}
          aria-controls={target}
          aria-expanded={target ? active : undefined}
          aria-pressed={target ? undefined : active}
        >
          <span>
            {label} {active ? "−" : "+"}
          </span>
        </button>
      )}
    </div>
  );
}

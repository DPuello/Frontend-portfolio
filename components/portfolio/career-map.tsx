"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { PortfolioLocale } from "./content";
import { LandmarkViewer } from "./landmark-viewer";
import { VoxelWorld } from "./map-depth";

const chapters = [
  {
    id: "campus",
    x: 23,
    y: 48,
    color: "#ffd197",
    en: {
      label: "The campus",
      period: "2021–2025 · Bogotá",
      title: "Multimedia and learning",
      description:
        "I studied Multimedia Engineering at Universidad Militar Nueva Granada and built interactive learning products at egroup, from Quest 2 and campus AR to web and mobile courses.",
      links: [
        { href: "#about", label: "Education" },
        { href: "#immersive", label: "Immersive work" },
      ],
    },
    es: {
      label: "El campus",
      period: "2021–2025 · Bogotá",
      title: "Multimedia y aprendizaje",
      description:
        "Estudié Ingeniería en Multimedia en la Universidad Militar Nueva Granada. En egroup construí experiencias educativas con Quest 2 y realidad aumentada, además de plataformas web y móviles.",
      links: [
        { href: "#about", label: "Formación" },
        { href: "#immersive", label: "Proyectos inmersivos" },
      ],
    },
  },
  {
    id: "studio",
    x: 43,
    y: 30,
    color: "#95d7aa",
    en: {
      label: "The international studio",
      period: "2025–2026 · Remote",
      title: "Building across borders",
      description:
        "At Rab2b, I worked remotely with international teams, led a migration to reusable Web Components and delivered at least ten published pages for four clients.",
      links: [{ href: "#rab2b", label: "Rab2b case study" }],
    },
    es: {
      label: "El estudio internacional",
      period: "2025–2026 · Remoto",
      title: "Construir a distancia",
      description:
        "En Rab2b trabajé en remoto con equipos internacionales, lideré una migración a Web Components reutilizables y entregué al menos diez páginas publicadas para cuatro clientes.",
      links: [{ href: "#rab2b", label: "Caso Rab2b" }],
    },
  },
  {
    id: "district",
    x: 70,
    y: 53,
    color: "#a1eccd",
    en: {
      label: "The app district",
      period: "2026 · Product development",
      title: "Products for real-world workflows",
      description:
        "Axxus connects apartment discovery to reservation with an interactive selector. SIGAPP brings offline capture and synchronization to teams working in the field.",
      links: [
        { href: "#axxus", label: "Axxus case study" },
        { href: "#sigapp", label: "SIGAPP case study" },
      ],
    },
    es: {
      label: "El distrito de apps",
      period: "2026 · Desarrollo de producto",
      title: "Aplicaciones para el trabajo real",
      description:
        "Axxus conecta la exploración de vivienda con la reserva mediante un selector interactivo. SIGAPP permite capturar datos sin conexión y sincronizarlos para los equipos en campo.",
      links: [
        { href: "#axxus", label: "Caso Axxus" },
        { href: "#sigapp", label: "Caso SIGAPP" },
      ],
    },
  },
] as const;

const labels = {
  en: {
    title: "Career map",
    play: "Play map animation",
    pause: "Pause map animation",
    wallpaper: "Download wallpaper",
    route: "Route",
    perspective: "Orbit camera",
    drag: "Drag to explore the valley",
  },
  es: {
    title: "Mapa de trayectoria",
    play: "Reproducir animación del mapa",
    pause: "Pausar animación del mapa",
    wallpaper: "Descargar paisaje",
    route: "Ruta",
    perspective: "Girar cámara",
    drag: "Arrastra para explorar el valle",
  },
};

export function CareerMap({ locale }: { locale: PortfolioLocale }) {
  const text = labels[locale];
  const [destination, setDestination] = useState(-1);
  const [selected, setSelected] = useState(0);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [supportsMotion, setSupportsMotion] = useState(false);
  const [showRoute, setShowRoute] = useState(true);
  const [angle, setAngle] = useState(0);
  const [worldReady, setWorldReady] = useState(false);
  const camera = useRef({ x: 0, y: 0 });
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const drag = useRef<{ id: number; x: number; start: number } | null>(null);
  const map = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const active = chapters[selected];
  const copy = active[locale];

  function aim(x: number, y: number) {
    camera.current.x = x;
    camera.current.y = y;
  }

  const pending = useRef<Animation | null>(null);
  useEffect(() => () => pending.current?.cancel(), []);
  function visit(index: number) {
    setDestination(index);
    const node = detail.current;
    pending.current?.cancel();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!node || reduce || index === selected) {
      setSelected(index);
      return;
    }
    const direction = index > selected ? 1 : -1;
    const exit = node.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translateY(" + -10 * direction + "px)" },
      ],
      { duration: 135, easing: "ease-in", fill: "both" },
    );
    pending.current = exit;
    exit.onfinish = () => {
      exit.cancel();
      setSelected(index);
      pending.current = node.animate(
        [
          { opacity: 0, transform: "translateY(" + 12 * direction + "px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 260, easing: "ease-out" },
      );
    };
  }

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setEnabled(!query.matches);
      setSupportsMotion(!query.matches);
    };
    syncMotion();
    query.addEventListener?.("change", syncMotion);

    const updateVisibility = (onScreen: boolean) =>
      setVisible(onScreen && !document.hidden);
    let onScreen = true;
    const handleVisibility = () => updateVisibility(onScreen);
    const observer =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            handleVisibility();
          })
        : null;
    if (map.current) observer?.observe(map.current);
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      query.removeEventListener?.("change", syncMotion);
    };
  }, []);

  return (
    <section className="journey" id="journey" aria-label={text.title}>
      <div
        className="journey-frame"
        ref={map}
        data-moving={enabled && visible}
        data-live={worldReady}
        onPointerDown={(event) => {
          if (
            !worldReady ||
            (event.target as HTMLElement).closest("button") ||
            !event.isPrimary ||
            event.button !== 0
          )
            return;
          drag.current = {
            id: event.pointerId,
            x: event.clientX,
            start: angle,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (drag.current?.id === event.pointerId) {
            const next = Math.max(
              -100,
              Math.min(
                100,
                Math.round(
                  drag.current.start + (event.clientX - drag.current.x) * 0.53,
                ),
              ),
            );
            aim(next / 100, 0);
            setAngle(next);
            return;
          }
          if (!enabled || event.pointerType !== "mouse") return;
          const { left, top, width, height } =
            event.currentTarget.getBoundingClientRect();
          aim(
            angle / 100 + ((event.clientX - left) / width - 0.5) * 0.25,
            ((event.clientY - top) / height - 0.5) * 0.3,
          );
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onPointerLeave={() => {
          if (!drag.current) aim(angle / 100, 0);
        }}
      >
        <VoxelWorld
          angle={angle}
          camera={camera.current}
          moving={enabled}
          pins={pins}
          ready={worldReady}
          selected={destination}
          setReady={setWorldReady}
          showRoute={showRoute}
          visible={visible}
        />
        {worldReady && (
          <button
            type="button"
            className="valley-reset"
            disabled={destination === -1 && angle === 0}
            onClick={() => {
              setDestination(-1);
              setAngle(0);
              aim(0, 0);
            }}
          >
            {locale === "es" ? "Vista general" : "Overview"}
          </button>
        )}
        {worldReady && <span className="world-hint">{text.drag}</span>}
        {chapters.map((chapter, index) => (
          <button
            type="button"
            className="journey-pin"
            key={chapter.id}
            ref={(pin) => {
              pins.current[index] = pin;
            }}
            style={
              {
                "--pin-x": `${chapter.x}%`,
                "--pin-y": `${chapter.y}%`,
                "--chapter": chapter.color,
              } as CSSProperties
            }
            aria-label={chapter[locale].label}
            aria-pressed={destination === index}
            aria-controls="journey-chapter"
            onClick={() => visit(index)}
          >
            <span className="journey-pin-number" aria-hidden="true">
              0{index + 1}
            </span>
            <span className="journey-pin-name" aria-hidden="true">
              {chapter[locale].label}
            </span>
          </button>
        ))}
      </div>

      <div className="journey-bar">
        <span className="kicker">{text.title}</span>
        <label className="map-perspective">
          {text.perspective}
          <input
            type="range"
            disabled={!worldReady}
            min={-100}
            max={100}
            value={angle}
            onChange={(event) => {
              const next = event.currentTarget.valueAsNumber;
              aim(next / 100, 0);
              setAngle(next);
            }}
          />
        </label>
        <div className="journey-tools">
          <button
            type="button"
            className="journey-route-toggle"
            disabled={!worldReady}
            aria-pressed={showRoute}
            onClick={() => setShowRoute(!showRoute)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 18h3a4 4 0 0 0 0-8H7a2 2 0 0 1 0-4h10" />
              <circle cx="5" cy="18" r="2" />
              <circle cx="19" cy="6" r="2" />
            </svg>
            {text.route}
          </button>
          {supportsMotion && (
            <button
              type="button"
              aria-label={enabled ? text.pause : text.play}
              title={enabled ? text.pause : text.play}
              onClick={() => setEnabled(!enabled)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={enabled ? "M9 5v14M15 5v14" : "m9 5 10 7-10 7z"} />
              </svg>
            </button>
          )}
          <a
            href="/portfolio/voxel-valley-wallpaper.jpg"
            download="juan-daniel-voxel-wallpaper.jpg"
          >
            {text.wallpaper}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4" />
            </svg>
          </a>
        </div>
      </div>

      <div className="journey-chapters">
        <ol className="journey-stops" aria-label={text.title}>
          {chapters.map((chapter, index) => (
            <li key={chapter.id}>
              <button
                type="button"
                aria-pressed={selected === index}
                aria-controls="journey-chapter"
                style={{ "--chapter": chapter.color } as CSSProperties}
                onClick={() => visit(index)}
              >
                <span aria-hidden="true">0{index + 1}</span>
                {chapter[locale].label}
              </button>
            </li>
          ))}
        </ol>
        <div
          className="journey-chapter-layout"
          ref={detail}
          style={{ "--chapter": active.color } as CSSProperties}
        >
          <div
            className="journey-chapter"
            id="journey-chapter"
            aria-live="polite"
            aria-atomic="true"
          >
            <p className="kicker">{copy.period}</p>
            <h2 key={active.id}>{copy.title}</h2>
            <p>{copy.description}</p>
            <div className="journey-links">
              {copy.links.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 18 18 6M9 6h9v9" />
                  </svg>
                </a>
              ))}
            </div>
          </div>
          <LandmarkViewer
            chapter={active.id}
            locale={locale}
            moving={enabled}
          />
        </div>
      </div>
    </section>
  );
}

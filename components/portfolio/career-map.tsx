"use client";

import { useEffect, useRef, useState } from "react";

import type { PortfolioLocale } from "./content";
import type { railway } from "./railway";

const chapters = [
  {
    id: "campus",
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

export function CareerMap({ locale }: { locale: PortfolioLocale }) {
  const es = locale === "es";
  const [index, setIndex] = useState(0),
    [paused, setPaused] = useState(false),
    [close, setClose] = useState(false),
    [failed, setFailed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    view = useRef<ReturnType<typeof railway> | null>(null),
    start = useRef<number | null>(null);
  const text = chapters[index][locale];
  const state = useRef({ index, paused, close });
  useEffect(() => {
    state.current = { index, paused, close };
    view.current?.update(index, paused, close);
  }, [index, paused, close]);
  useEffect(() => {
    let cancelled = false;
    import("./railway")
      .then(({ railway }) => {
        if (cancelled || !canvas.current) return;
        const scene = railway(canvas.current);
        view.current = scene;
        const s = state.current;
        scene.update(s.index, s.paused, s.close);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      view.current?.dispose();
      view.current = null;
    };
  }, []);
  function visit(next: number) {
    setIndex(Math.max(0, Math.min(2, next)));
  }
  return (
    <section
      id="journey"
      className="rail-trip"
      aria-label={es ? "Mi trayectoria en tren" : "Career by rail"}
    >
      {!failed && (
        <div className="rail-view">
          <canvas
            ref={canvas}
            aria-hidden="true"
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              start.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (start.current !== null)
                view.current?.pan(
                  Math.max(
                    -4,
                    Math.min(4, (start.current - e.clientX) * 0.024),
                  ),
                );
            }}
            onPointerUp={(e) => {
              if (start.current === null) return;
              const dx = start.current - e.clientX;
              start.current = null;
              view.current?.pan(0);
              if (Math.abs(dx) > 38) visit(index + Math.sign(dx));
              else if (Math.abs(dx) < 6) setClose((v) => !v);
            }}
            onLostPointerCapture={() => {
              start.current = null;
              view.current?.pan(0);
            }}
          />
          <div className="rail-tools">
            <button
              type="button"
              aria-pressed={paused}
              onClick={() => setPaused(!paused)}
              aria-label={
                paused ? (es ? "Reanudar" : "Resume") : es ? "Pausar" : "Pause"
              }
            >
              {paused ? "▶" : "Ⅱ"}
            </button>
            <button
              type="button"
              aria-pressed={close}
              onClick={() => setClose(!close)}
              aria-label={
                close
                  ? es
                    ? "Alejar"
                    : "Zoom out"
                  : es
                    ? "Acercar"
                    : "Zoom in"
              }
            >
              {close ? "−" : "+"}
            </button>
          </div>
        </div>
      )}
      <div className="wrap rail-guide">
        <nav
          aria-label={es ? "Estaciones" : "Stations"}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            const i = Math.max(
              0,
              Math.min(2, index + (e.key === "ArrowRight" ? 1 : -1)),
            );
            visit(i);
            e.currentTarget
              .querySelectorAll("button")
              [i].focus({ preventScroll: true });
          }}
        >
          {chapters.map((c, i) => (
            <button
              type="button"
              key={c.id}
              aria-pressed={index === i}
              aria-controls="rail-story"
              onClick={() => visit(i)}
            >
              <span>0{i + 1}</span>
              {c[locale].label}
            </button>
          ))}
        </nav>
        <div id="rail-story" aria-live="polite" aria-atomic="true">
          <div key={index} className="rail-copy">
            <div>
              <p className="kicker">{text.period}</p>
              <h2>{text.title}</h2>
            </div>
            <div>
              <p>{text.description}</p>
              <div className="rail-links">
                {text.links.map((link) => (
                  <a className="text-link" key={link.href} href={link.href}>
                    {link.label} ↗
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

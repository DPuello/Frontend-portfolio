"use client";

import { useEffect, useRef, useState } from "react";
import type { PortfolioLocale } from "./content";
import { createFlight, gates } from "./voxel-flight";

const directions: Record<string, string> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  a: "left",
  d: "right",
  w: "up",
  s: "down",
};

export function FlightDeck({
  locale,
  onClose,
}: {
  locale: PortfolioLocale;
  onClose: () => void;
}) {
  const es = locale === "es";
  const dialog = useRef<HTMLDialogElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<ReturnType<typeof createFlight> | null>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    px: number;
    py: number;
  } | null>(null);
  const [mode, setMode] = useState<
    "ready" | "flying" | "paused" | "done" | "error"
  >("ready");
  const [result, setResult] = useState({ score: 0, passed: 0, hit: false });
  const [best, setBest] = useState(0);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    game.current = createFlight();
    try {
      setBest(Number(localStorage.getItem("sky-courier-best")) || 0);
    } catch {}
    return () => {
      el.close();
      document.body.style.overflow = overflow;
      game.current = null;
    };
  }, []);
  useEffect(() => {
    const el = canvas.current!,
      world = game.current;
    const ctx = el.getContext("2d", { alpha: false });
    if (!world || !ctx) {
      setMode("error");
      return;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = 0,
      id = 0,
      ratio = Math.min(devicePixelRatio || 1, 1.35),
      slow = 0;
    const paint = () => world.draw(ctx, el.width, el.height, reduced);
    function resize() {
      const rect = el.getBoundingClientRect(),
        scale = Math.min(
          ratio,
          Math.sqrt(850000 / Math.max(1, rect.width * rect.height)),
        );
      el.width = Math.max(1, Math.round(rect.width * scale));
      el.height = Math.max(1, Math.round(rect.height * scale));
      paint();
    }
    function frame(now: number) {
      const elapsed = last ? now - last : 0;
      last = now;
      if (elapsed > 38 && ++slow >= 10 && ratio > 0.65) {
        ratio = Math.max(0.65, ratio * 0.78);
        slow = 0;
        resize();
      }
      const event = world!.step(Math.min(elapsed / 1000, 0.06));
      paint();
      if (event) {
        setResult(event);
        if (event.done) {
          setMode("done");
          setBest((old) => {
            const record = Math.max(old, event.score);
            try {
              localStorage.setItem("sky-courier-best", String(record));
            } catch {}
            return record;
          });
          return;
        }
      }
      id = requestAnimationFrame(frame);
    }
    resize();
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
    observer?.observe(el);
    function pause() {
      if (mode === "flying") setMode("paused");
    }
    function visibility() {
      if (document.hidden) pause();
    }
    window.addEventListener("resize", resize);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", visibility);
    if (mode === "flying") {
      el.focus({ preventScroll: true });
      id = requestAnimationFrame(frame);
    }
    return () => {
      world.keys.clear();
      drag.current = null;
      cancelAnimationFrame(id);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [mode]);
  function fly() {
    if (mode === "done") {
      game.current = createFlight();
      setResult({ score: 0, passed: 0, hit: false });
    }
    setMode("flying");
  }
  return (
    <dialog
      ref={dialog}
      className="sky-deck"
      aria-label="Sky Courier"
      onCancel={onClose}
      onKeyDown={(e) => {
        if (mode !== "flying") return;
        const dir = directions[e.key] || directions[e.key.toLowerCase()];
        if (dir) {
          e.preventDefault();
          game.current?.keyboard();
          game.current?.keys.add(dir);
        }
        if (e.key.toLowerCase() === "p" && !e.repeat) setMode("paused");
      }}
      onKeyUp={(e) => {
        game.current?.keys.delete(
          directions[e.key] || directions[e.key.toLowerCase()],
        );
      }}
    >
      <canvas
        ref={canvas}
        tabIndex={-1}
        aria-label={
          es ? "Vuelo entre islas de vóxeles" : "Flight through voxel islands"
        }
        onPointerDown={(e) => {
          if (mode !== "flying" || !e.isPrimary) return;
          const pos = game.current!.position();
          drag.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            px: pos.x,
            py: pos.y,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const size = Math.min(
            e.currentTarget.clientWidth,
            e.currentTarget.clientHeight,
          );
          game.current?.steer(
            d.px + ((e.clientX - d.x) * 24) / size,
            d.py - ((e.clientY - d.y) * 16) / size,
          );
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      />
      <header className="sky-hud">
        <strong>Sky Courier</strong>
        <span>
          ◎ {result.score} / {gates.length}
        </span>
        {mode === "flying" && (
          <button onClick={() => setMode("paused")}>
            {es ? "Pausa" : "Pause"}
          </button>
        )}
        <button onClick={onClose}>{es ? "Salir" : "Exit"}</button>
      </header>
      {mode === "flying" ? (
        <div className="sky-radio" aria-live="polite">
          {result.passed === 0
            ? es
              ? "Cruza los aros dorados"
              : "Fly through the gold rings"
            : (result.hit
                ? es
                  ? "✓ Aro cruzado"
                  : "✓ Ring cleared"
                : es
                  ? "Aro perdido"
                  : "Ring missed") +
              " · " +
              result.passed +
              "/" +
              gates.length}
        </div>
      ) : (
        <div className="sky-overlay">
          <div className="sky-panel">
            <small>SKY COURIER</small>
            <h2>
              {mode === "ready"
                ? es
                  ? "Pilota entre islas"
                  : "Fly the islands"
                : mode === "paused"
                  ? es
                    ? "Vuelo en pausa"
                    : "Flight paused"
                  : mode === "error"
                    ? es
                      ? "Lienzo no disponible"
                      : "Canvas unavailable"
                    : es
                      ? "Ruta completada"
                      : "Route complete"}
            </h2>
            <p>
              {mode === "done"
                ? (es ? "Aros cruzados" : "Rings cleared") +
                  " · " +
                  result.score +
                  "/" +
                  gates.length +
                  " · " +
                  (es ? "Récord" : "Best") +
                  " " +
                  best
                : mode === "error"
                  ? es
                    ? "Tu navegador necesita Canvas 2D para dibujar el mundo."
                    : "Your browser needs Canvas 2D to draw the world."
                  : es
                    ? "Pilota con WASD o las flechas. En pantalla táctil, arrastra para virar y subir. Atraviesa los 12 aros dorados."
                    : "Use WASD or arrows to fly. On touchscreens, drag to steer and climb. Fly through all 12 gold rings."}
            </p>
            {mode !== "error" && (
              <button onClick={fly}>
                {mode === "paused"
                  ? es
                    ? "Continuar"
                    : "Resume"
                  : mode === "done"
                    ? es
                      ? "Volar otra vez"
                      : "Fly again"
                    : es
                      ? "Iniciar vuelo"
                      : "Start flight"}
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

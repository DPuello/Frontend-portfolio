"use client";

import { useEffect, useRef, useState } from "react";
import type { PortfolioLocale } from "./content";
import type { Landmark } from "./landmark-model";
import type { mountLandmark } from "./landmark-renderer";

const labels = {
  en: {
    loading: "Loading model…",
    left: "Rotate left",
    right: "Rotate right",
    in: "Zoom in",
    out: "Zoom out",
    reset: "Reset view",
    hint: "Drag to turn · Use the controls to zoom",
    scene: "Interactive landmark",
  },
  es: {
    loading: "Cargando modelo…",
    left: "Girar a la izquierda",
    right: "Girar a la derecha",
    in: "Acercar",
    out: "Alejar",
    reset: "Restablecer vista",
    hint: "Arrastra para girar · Usa los controles para acercarte",
    scene: "Lugar interactivo",
  },
};

export function LandmarkViewer({
  chapter,
  locale,
  moving,
}: {
  chapter: Landmark;
  locale: PortfolioLocale;
  moving: boolean;
}) {
  const copy = labels[locale];

  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const [visible, setVisible] = useState(false);
  const display = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof mountLandmark> | null>(null);
  const latest = useRef({ chapter, moving });
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => {
    latest.current = { chapter, moving };
  }, [chapter, moving]);

  useEffect(() => {
    if (!display.current || typeof IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(display.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    import("./landmark-renderer")
      .then(({ mountLandmark }) => {
        if (cancelled || !canvas.current) return;
        const scene = mountLandmark(
          canvas.current,
          latest.current.chapter,
          () => setStatus("failed"),
        );
        renderer.current = scene;
        scene.motion(latest.current.moving);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("failed");
      });
    return () => {
      cancelled = true;
      drag.current = null;
      renderer.current?.dispose();
      renderer.current = null;
    };
  }, []);

  useEffect(() => {
    if (status !== "failed") return;
    renderer.current?.dispose();
    renderer.current = null;
  }, [status]);

  useEffect(() => {
    renderer.current?.setChapter(chapter);
  }, [chapter]);
  useEffect(() => {
    renderer.current?.motion(moving);
  }, [moving]);

  if (status === "failed") return null;
  const ready = status === "ready";
  const controls = [
    {
      label: copy.left,
      path: "m14 6-6 6 6 6",
      act: () => renderer.current?.rotate(-0.36),
    },
    {
      label: copy.right,
      path: "m10 6 6 6-6 6",
      act: () => renderer.current?.rotate(0.36),
    },
    {
      label: copy.out,
      path: "M6 12h12",
      act: () => renderer.current?.zoom(false),
    },
    {
      label: copy.in,
      path: "M6 12h12m-6-6v12",
      act: () => renderer.current?.zoom(true),
    },
    {
      label: copy.reset,
      path: "M6 6v5h5m-5 0a7 7 0 1 1 1 6",
      act: () => renderer.current?.reset(),
    },
  ];

  return (
    <div
      className="landmark-viewer"
      data-motion={moving && visible}
      data-ready={ready}
    >
      <div className="landmark-display" ref={display}>
        {
          <canvas
            ref={canvas}
            className="landmark-canvas"
            aria-label={copy.scene}
            role="img"
            onPointerDown={(event) => {
              if (!ready || !event.isPrimary || event.button !== 0) return;
              drag.current = {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
              };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (drag.current?.id !== event.pointerId) return;
              renderer.current?.rotate(
                (event.clientX - drag.current.x) * 0.012,
                (event.clientY - drag.current.y) * 0.008,
              );
              drag.current = {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
              };
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          />
        }
      </div>
      {ready && (
        <div className="landmark-controls">
          <p>{copy.hint}</p>
          <div>
            {controls.map(({ label, path, act }) => (
              <button
                key={label}
                type="button"
                onClick={act}
                aria-label={label}
                title={label}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={path} />
                </svg>
              </button>
            ))}
          </div>
        </div>
      )}
      {status === "loading" && (
        <p className="landmark-message" role="status">
          {copy.loading}
        </p>
      )}
    </div>
  );
}

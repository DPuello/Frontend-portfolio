"use client";

import { useEffect, useRef, useState } from "react";
import type { PortfolioLocale } from "./content";
import type { Landmark } from "./landmark-model";
import type { mountLandmark } from "./landmark-renderer";

const labels = {
  en: {
    open: "Explore in 3D",
    close: "Back to illustration",
    loading: "Loading model…",
    unavailable: "The illustration is available on this device.",
    left: "Rotate left",
    right: "Rotate right",
    in: "Zoom in",
    out: "Zoom out",
    reset: "Reset view",
    hint: "Drag to turn · Use the controls to zoom",
    scene: "Interactive landmark",
  },
  es: {
    open: "Explorar en 3D",
    close: "Volver a la ilustración",
    loading: "Cargando modelo…",
    unavailable: "Puedes explorar este lugar en la ilustración.",
    left: "Girar a la izquierda",
    right: "Girar a la derecha",
    in: "Acercar",
    out: "Alejar",
    reset: "Restablecer vista",
    hint: "Arrastra para girar · Usa los controles para acercarte",
    scene: "Lugar interactivo",
  },
};

function LandmarkIllustration({ chapter }: { chapter: Landmark }) {
  return (
    <svg
      className="landmark-illustration"
      viewBox="0 0 280 164"
      aria-hidden="true"
    >
      <ellipse className="landmark-floor" cx="140" cy="132" rx="75" ry="12" />
      <circle className="landmark-halo" cx="140" cy="77" r="58" />
      <ellipse
        className="landmark-orbit"
        cx="140"
        cy="78"
        rx="104"
        ry="26"
        transform="rotate(-14 140 78)"
      />
      <g className="landmark-float">
        {chapter === "campus" && (
          <>
            <path
              fill="#bd7890"
              stroke="#ffe0b2"
              d="M62 102 62 55Q105 48 140 72Q176 48 218 55V102Q179 100 140 121Q102 100 62 102Z"
            />
            <path
              fill="#ffe2b4"
              stroke="#422942"
              d="M67 97V47Q105 45 140 68V113Q102 94 67 97Z"
            />
            <path
              fill="#f6ae8e"
              stroke="#422942"
              d="M140 68Q177 44 213 47V97Q177 94 140 113Z"
            />
            <path
              stroke="#8e4f65"
              d="M81 61q23 0 43 13m-43-1q23 0 43 13m-43-1q23 0 43 13m31-24q19-13 43-13m-43 25q19-13 43-13m-43 25q19-13 43-13"
            />
            <path
              className="landmark-spark"
              fill="#ffeb91"
              stroke="none"
              d="M143 22l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"
            />
          </>
        )}
        {chapter === "studio" && (
          <>
            <circle fill="#8071b4" stroke="#e6d6ff" cx="140" cy="78" r="42" />
            <ellipse stroke="#c6acff" cx="140" cy="78" rx="20" ry="42" />
            <path
              stroke="#cab1ff"
              d="M100 78h80m-72-22q32 12 64 0m-64 44q32-12 64 0"
            />
            <ellipse
              stroke="#ffe1a4"
              cx="140"
              cy="78"
              rx="64"
              ry="18"
              transform="rotate(-31 140 78)"
            />
            <g className="landmark-spark">
              <rect
                x="179"
                y="39"
                width="12"
                height="12"
                rx="2"
                fill="#ffd197"
                stroke="#fff0cf"
              />
              <rect
                x="88"
                y="108"
                width="8"
                height="8"
                fill="#80ece0"
                stroke="#cafff7"
              />
            </g>
          </>
        )}
        {chapter === "district" && (
          <>
            <rect
              x="78"
              y="53"
              width="60"
              height="57"
              rx="7"
              fill="#2c6479"
              stroke="#aef2ec"
            />
            <path stroke="#aef2ec" d="M89 68h37m-37 10h26m-26 10h31" />
            <rect
              x="129"
              y="28"
              width="60"
              height="94"
              rx="11"
              fill="#7cd5c6"
              stroke="#d5fff4"
            />
            <rect
              x="137"
              y="40"
              width="44"
              height="65"
              rx="5"
              fill="#24486b"
              stroke="#32526a"
            />
            <path
              className="landmark-spark"
              stroke="#b2f9d5"
              strokeWidth="3"
              d="m146 76 9 8 17-20"
            />
            <path stroke="#355d75" d="M155 113h8" />
            <path
              fill="#ffd294"
              stroke="#ffebbf"
              d="M205 59l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z"
            />
          </>
        )}
      </g>
      <g className="landmark-glints" fill="currentColor" stroke="none">
        <rect x="51" y="45" width="5" height="5" />
        <rect x="220" y="105" width="4" height="4" />
        <rect x="116" y="19" width="3" height="3" />
        <rect x="192" y="132" width="3" height="3" />
      </g>
    </svg>
  );
}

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
  const [open, setOpen] = useState(false);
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
    if (!open) return;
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
  }, [open]);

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

  const ready = open && status === "ready";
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
        {!ready && <LandmarkIllustration key={chapter} chapter={chapter} />}
        {open && status !== "failed" && (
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
        )}
        <button
          type="button"
          className="landmark-switch"
          aria-pressed={open}
          onClick={() => {
            setStatus("loading");
            setOpen(!open);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zm0 9 8-4.5m-8 4.5L4 7.5m8 4.5v9" />
          </svg>
          {open ? copy.close : copy.open}
        </button>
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
      {open && !ready && (
        <p className="landmark-message" role="status">
          {status === "failed" ? copy.unavailable : copy.loading}
        </p>
      )}
    </div>
  );
}

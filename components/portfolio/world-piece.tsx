"use client";
import { openFrom } from "./navigation";
import { useEffect, useRef } from "react";
import type { Piece } from "./piece-renderer";

export function WorldPiece({ kind }: { kind: Piece }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let stopped = false,
      dispose: (() => void) | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        import("./piece-renderer")
          .then(({ mountPiece }) => {
            if (!stopped) dispose = mountPiece(el, kind);
          })
          .catch(() => {
            el.hidden = true;
          });
      },
      { rootMargin: "220px" },
    );
    io.observe(el);
    return () => {
      stopped = true;
      io.disconnect();
      dispose?.();
    };
  }, [kind]);
  return (
    <canvas
      className="world-piece"
      data-piece={kind}
      ref={ref}
      aria-hidden="true"
    />
  );
}

export function ProjectPiece({ kind, label }: { kind: Piece; label: string }) {
  return (
    <button
      type="button"
      className="project-piece"
      aria-label={label}
      aria-controls={"case-" + kind}
      onClick={(e) => {
        const drawer = document.getElementById("case-" + kind);
        if (drawer) openFrom(e.currentTarget, drawer);
      }}
    >
      <WorldPiece kind={kind} />
    </button>
  );
}

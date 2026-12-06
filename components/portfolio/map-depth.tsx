"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { MapCamera, mountMapWorld } from "./map-world";

export function VoxelWorld({
  selected,
  moving,
  visible,
  camera,
  angle,
  showRoute,
  pins,
  ready,
  setReady,
}: {
  selected: number;
  moving: boolean;
  visible: boolean;
  camera: MapCamera;
  angle: number;
  showRoute: boolean;
  pins: RefObject<(HTMLButtonElement | null)[]>;
  ready: boolean;
  setReady: (ready: boolean) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof mountMapWorld> | null>(null);
  const [started, setStarted] = useState(false);
  const current = useRef({ moving, selected, showRoute });

  useEffect(() => {
    current.current = { moving, selected, showRoute };
    renderer.current?.update(moving, selected, showRoute);
  }, [moving, selected, showRoute, angle]);

  useEffect(() => {
    if (visible) setStarted(true);
  }, [visible]);

  useEffect(() => {
    if (!started) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      import("./map-world")
        .then(({ mountMapWorld }) => {
          if (cancelled || !canvas.current) return;
          const world = mountMapWorld(
            canvas.current,
            camera,
            () => pins.current ?? [],
            () => setReady(true),
            () => {
              renderer.current?.dispose();
              renderer.current = null;
              setReady(false);
            },
          );
          renderer.current = world;
          world.update(
            current.current.moving,
            current.current.selected,
            current.current.showRoute,
          );
        })
        .catch(() => {
          if (!cancelled) setReady(false);
        });
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      renderer.current?.dispose();
      renderer.current = null;
    };
  }, [camera, pins, setReady, started]);

  return (
    <div
      className="world-viewport"
      data-world={ready ? "3d" : "fallback"}
      aria-hidden="true"
    >
      <div className="world-sun" />
      {/* The poster is rendered from the same terrain used in the live scene. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/portfolio/voxel-valley.webp"
        srcSet="/portfolio/voxel-valley-small.webp 600w, /portfolio/voxel-valley.webp 1400w"
        sizes="(max-width: 760px) calc(100vw - 24px), 90vw"
        width={1400}
        height={800}
        alt=""
        className="world-poster"
        fetchPriority="high"
      />
      {started && <canvas ref={canvas} className="map-world" />}
    </div>
  );
}

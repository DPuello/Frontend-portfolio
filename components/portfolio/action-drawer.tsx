"use client";

import {
  useEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";

export type Gesture =
  | "bow"
  | "cartridge"
  | "signal"
  | "pinata"
  | "train"
  | "camera";

import { WorldPiece } from "./world-piece";
export function ActionSummary({
  kind,
  label,
  name,
}: {
  kind: Gesture;
  label: string;
  name?: string;
}) {
  return (
    <summary className="gesture-trigger" aria-label={name}>
      <WorldPiece kind={kind} />
      <span>{label}</span>
      <b aria-hidden="true" className="gesture-sign" />
    </summary>
  );
}
export function ActionDrawer({
  kind,
  label,
  name,
  id,
  onToggle,
  onOpening,
  children,
}: {
  kind: Gesture;
  label: string;
  name?: string;
  id?: string;
  onToggle?: (event: SyntheticEvent<HTMLDetailsElement>) => void;
  onOpening?: () => void;
  children: ReactNode;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const closingRef = useRef(false);

  useEffect(() => () => animationRef.current?.cancel(), []);

  function toggle(event: MouseEvent<HTMLDetailsElement>) {
    const details = detailsRef.current;
    const target = event.target as HTMLElement;
    if (
      !details ||
      !target.closest("summary") ||
      target.closest("details") !== details
    )
      return;
    event.preventDefault();
    const body = details.querySelector<HTMLElement>(":scope > .gesture-fold");
    const opening = !details.open || closingRef.current;
    closingRef.current = !opening;
    details.toggleAttribute("data-closing", !opening);
    if (!details.open) {
      onOpening?.();
      details.open = true;
    }
    function settle() {
      if (!details) return;
      details.open = !closingRef.current;
      details.removeAttribute("data-closing");
      animationRef.current?.cancel();
      animationRef.current = null;
      closingRef.current = false;
    }
    if (
      !body ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !body.animate
    ) {
      settle();
      return;
    }
    const running = animationRef.current;
    if (running) {
      running.reverse();
      return;
    }
    const animation = body.animate(
      [
        { gridTemplateRows: "0fr", opacity: 0, transform: "translateY(-6px)" },
        { gridTemplateRows: "1fr", opacity: 1, transform: "none" },
      ],
      { duration: 380, easing: "cubic-bezier(.35,0,.2,1)", fill: "both" },
    );
    if (!opening) {
      animation.currentTime = 380;
      animation.reverse();
    }
    animationRef.current = animation;
    animation.onfinish = settle;
  }

  return (
    <details
      ref={detailsRef}
      id={id}
      className={"gesture gesture-" + kind}
      onClick={toggle}
      onToggle={onToggle}
    >
      <ActionSummary kind={kind} label={label} name={name} />
      <div className="gesture-fold">
        <div className="gesture-clip">
          <div className="gesture-body">{children}</div>
        </div>
      </div>
    </details>
  );
}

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

// Each silhouette has a raised top and a recessed right face in the same projection.
function Brick({
  x,
  y,
  w,
  h,
  c,
  d = 3,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  c: string;
  d?: number;
}) {
  return (
    <g fill={c}>
      <path d={`M${x} ${y}l${d} ${-d / 2}h${w}l${-d} ${d / 2}z`} />
      <path
        d={`M${x + w} ${y}l${d} ${-d / 2}v${h}l${-d} ${d / 2}z`}
        style={{ filter: "brightness(.62)" }}
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        style={{ filter: "brightness(.9)" }}
      />
    </g>
  );
}
function Bow() {
  return (
    <>
      <g className="target">
        <Brick x={123} y={30} w={5} h={15} c="#a07861" />
        <Brick x={108} y={9} w={28} h={25} c="#ec9079" />
        <Brick x={113} y={13} w={18} h={17} c="#fff0b7" />
        <Brick x={118} y={17} w={8} h={9} c="#d46562" />
      </g>
      <g className="wood">
        <path
          d="M24 7L16 23l8 15"
          fill="none"
          stroke="#f6e1b4"
          strokeWidth="1.7"
        />
        {[
          [24, 6],
          [28, 10],
          [32, 15],
          [34, 20],
          [32, 26],
          [28, 31],
          [24, 36],
        ].map(([x, y]) => (
          <Brick
            key={y}
            x={x}
            y={y}
            w={5}
            h={6}
            c={y === 20 ? "#c58964" : "#e6ba78"}
          />
        ))}
      </g>
      <g className="shaft">
        <path fill="#a6db94" d="M12 17l8 3v5l-8 3 3-6z" />
        <Brick x={17} y={21} w={28} h={2.5} c="#ffe4b5" d={1} />
        <path fill="#b6e8ea" d="M42 17l10 5-10 5z" />
      </g>
    </>
  );
}
function Pinata() {
  const stripes = ["#ffbb68", "#ed7e9e", "#80d3cf", "#c297ef"];
  return (
    <>
      <path d="M105 0v10" stroke="#dbc9ad" strokeWidth="2" />
      <g className="donkey">
        <g className="hind">
          <Brick x={88} y={28} w={5} h={13} c="#88d9d1" />
          <Brick x={98} y={28} w={5} h={10} c="#f5ad62" />
          {stripes.map((c, i) => (
            <Brick key={c} x={86} y={16 + i * 3.8} w={18} h={4} c={c} />
          ))}
          <path fill="#fbc66f" d="M87 21l-8-4-4-8 7 3z" />
        </g>
        <g className="fore">
          <Brick x={110} y={28} w={5} h={13} c="#de8fc5" />
          {stripes.map((c, i) => (
            <Brick key={c} x={104} y={16 + i * 3.8} w={13} h={4} c={c} />
          ))}
          <Brick x={109} y={7} w={11} h={15} c="#e992ba" />
          <Brick x={115} y={12} w={10} h={7} c="#ffce76" />
          <Brick x={109} y={2} w={3.5} h={7} c="#a6d9c1" />
          <rect x={115} y={9} width={2.7} height={2.7} fill="#413647" />
        </g>
      </g>
      <g className="bat">
        <g transform="rotate(-31 40 34)">
          <Brick x={38} y={8} w={7} h={19} c="#fdc588" />
          <Brick x={39} y={26} w={4} h={12} c="#d49571" />
          <Brick x={38} y={37} w={6} h={3} c="#a77967" />
        </g>
      </g>
      <g className="sweets">
        {stripes.map((c, i) => (
          <g key={c} className={"sweet sweet-" + i}>
            <Brick
              x={97 + i * 3}
              y={23 + (i % 2) * 3}
              w={4}
              h={4}
              c={c}
              d={1}
            />
          </g>
        ))}
      </g>
    </>
  );
}
function Cartridge() {
  return (
    <>
      <g className="slot">
        <Brick x={74} y={30} w={39} h={11} c="#92adaf" />
        <path d="M77 29l3-2h27l-3 2z" fill="#253737" />
      </g>
      <g className="chip">
        <Brick x={80} y={3} w={23} h={21} c="#9de1aa" />
        <Brick x={84} y={6} w={15} h={9} c="#4c856e" d={1} />
        {[84, 88, 92, 96].map((x) => (
          <rect key={x} x={x} y={20} width={2} height={5} fill="#ffd779" />
        ))}
      </g>
      <rect
        className="led"
        x={103}
        y={34}
        width={5}
        height={3}
        fill="#bcff9c"
      />
    </>
  );
}
function Signal() {
  return (
    <>
      <Brick x={30} y={28} w={25} h={11} c="#c09adb" />
      <Brick x={39} y={12} w={5} h={18} c="#dcceea" />
      <Brick x={38} y={8} w={7} h={6} c="#e8c0ff" />
      {[0, 1, 2].map((i) => (
        <path
          className={"wave wave-" + i}
          key={i}
          d={`M${54 + i * 13} ${16 - i * 3}q${8 + i * 4} ${5 + i * 3} 0 ${12 + i * 5}`}
          stroke="#e7b5f7"
          strokeWidth="4"
          fill="none"
        />
      ))}
      <Brick x={111} y={16} w={15} h={22} c="#aa93be" />
      <rect
        className="led"
        x={114}
        y={21}
        width={8}
        height={7}
        fill="#e5ffad"
      />
    </>
  );
}
function Train() {
  return (
    <>
      <path d="M9 38h132m-128 5h128" stroke="#998897" strokeWidth="2" />
      {[18, 35, 52, 69, 86, 103, 120].map((x) => (
        <path key={x} d={`M${x} 37l-4 8`} stroke="#b18d77" strokeWidth="3" />
      ))}
      <g className="tram">
        <Brick x={19} y={17} w={39} h={15} c="#eaba73" />
        <Brick x={17} y={14} w={41} h={4} c="#ea9677" />
        {[23, 34, 45].map((x) => (
          <Brick key={x} x={x} y={19} w={7} h={7} c="#6ba6af" d={1} />
        ))}
        <Brick x={23} y={33} w={7} h={5} c="#897d91" />
        <Brick x={46} y={33} w={7} h={5} c="#897d91" />
      </g>
    </>
  );
}
function Camera() {
  return (
    <>
      <Brick x={65} y={17} w={34} h={20} c="#93b1c0" />
      <Brick x={69} y={12} w={11} h={6} c="#d3a98c" />
      <Brick x={74} y={20} w={15} h={13} c="#594f70" />
      <Brick x={78} y={23} w={7} h={7} c="#a8ebe1" />
      <path
        className="flash"
        fill="#ffefaf"
        d="M102 17l7-10 1 6 9-3-8 8 7 2-13 2z"
      />
    </>
  );
}
const art = {
  bow: Bow,
  cartridge: Cartridge,
  signal: Signal,
  pinata: Pinata,
  train: Train,
  camera: Camera,
};
export function ActionArt({ kind }: { kind: Gesture }) {
  const Drawing = art[kind];
  return (
    <svg
      className="gesture-art"
      viewBox="0 0 148 48"
      aria-hidden="true"
      focusable="false"
    >
      <Drawing />
    </svg>
  );
}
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
      <ActionArt kind={kind} />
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
    // Rewind the same SVG tracks from their current time, including partial hits.
    for (const track of details
      .querySelector(".gesture-art")
      ?.getAnimations({ subtree: true }) ?? []) {
      if (!("animationName" in track)) continue;
      if (opening && track.playbackRate > 0) continue;
      const end = Number(track.effect?.getComputedTiming().endTime);
      track.updatePlaybackRate(opening ? 1 : -Math.max(1, end / 340));
      track.play();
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

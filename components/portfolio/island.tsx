"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  makeIsland,
  sleepAfter,
  meadow,
  grid,
  key,
  type Tile,
  type Tool,
} from "./cat-island";
import { islandView } from "./island-view";
import type { PortfolioLocale } from "./content";

function session() {
  let world = makeIsland();
  const views = new Set<() => void>(),
    listeners = new Set<() => void>();
  let frame = 0,
    last = 0,
    reduced = false,
    snapshot = "0/0/0/awake/0";
  function update() {
    const next = [
      world.state.meals[world.state.active],
      world.state.foods.length,
      world.state.plants.size,
      world.state.phase,
      world.state.active,
    ].join("/");
    if (next !== snapshot) {
      snapshot = next;
      listeners.forEach((fn) => fn());
    }
  }
  function tick(time: number) {
    frame = 0;
    if (!views.size || document.hidden) {
      last = 0;
      return;
    }
    const elapsed = time - last;
    if (!last || elapsed >= 1000 / 60 - 1) {
      const dt = last ? Math.min(0.08, elapsed / 1000) : 0;
      world.step(dt, !reduced);
      views.forEach((draw) => draw());
      update();
      last = time;
    }
    const s = world.state;
    if (
      !reduced ||
      s.foods.length ||
      s.chew > 0 ||
      s.joy > 0 ||
      s.yarn ||
      s.phase === "nesting" ||
      world.busy()
    )
      frame = requestAnimationFrame(tick);
    else last = 0;
  }
  function wake() {
    if (!frame && views.size && !document.hidden)
      frame = requestAnimationFrame(tick);
  }
  return {
    get world() {
      return world;
    },
    restart() {
      world = makeIsland();
      update();
      views.forEach((fn) => fn());
      wake();
    },
    subscribe: (fn: () => void) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    snapshot: () => snapshot,
    enter(draw: () => void) {
      views.add(draw);
      draw();
      wake();
      return () => {
        views.delete(draw);
        if (!views.size) {
          cancelAnimationFrame(frame);
          frame = 0;
          last = 0;
        }
      };
    },
    place(t: Tile, tool: Tool) {
      world.place(t, tool);
      views.forEach((fn) => fn());
      update();
      wake();
    },
    toss() {
      world.toss();
      wake();
    },
    motion(value: boolean) {
      reduced = value;
      wake();
    },
    wake,
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    },
  };
}
const IslandContext = createContext<ReturnType<typeof session> | null>(null);

export function IslandProvider({ children }: { children: ReactNode }) {
  const [sim] = useState(session);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => sim.motion(query.matches);
    const visibility = () => {
      if (document.hidden) sim.stop();
      else sim.wake();
    };
    motion();
    query.addEventListener("change", motion);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      sim.stop();
      query.removeEventListener("change", motion);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [sim]);
  return (
    <IslandContext.Provider value={sim}>{children}</IslandContext.Provider>
  );
}

const words = {
  es: {
    food: "Dar empanada",
    flower: "Plantar flor",
    lamp: "Poner farol",
    pet: "Acariciar a Miga",
    rotate: "Girar la isla",
    title: [
      "La isla de Miga",
      "El jardín de Miga",
      "El sendero de faroles",
      "Un mimo para Miga",
    ],
    hint: [
      "Toca el suelo para dejar una empanada. Miga irá a buscarla.",
      "Toca la tierra para sembrar flores en la misma isla.",
      "Elige un lugar para iluminar el camino de Miga.",
      "Toca a Miga para darle cariño.",
    ],
    eaten: "Empanadas comidas",
    pending: "por recoger",
    keyboard:
      "Usa las flechas y Enter. Para la comida, 1 elige tierra, 2 agua, 3 techo y 4 árbol.",
  },
  en: {
    food: "Give an empanada",
    flower: "Plant a flower",
    lamp: "Place a lantern",
    pet: "Pet Miga",
    rotate: "Rotate island",
    title: [
      "Miga’s island",
      "Miga’s garden",
      "The lantern trail",
      "A little love for Miga",
    ],
    hint: [
      "Tap the ground to leave an empanada. Miga will chase it.",
      "Tap the soil to plant flowers on the same island.",
      "Choose a spot to light Miga’s path.",
      "Tap Miga to give her some affection.",
    ],
    eaten: "Empanadas eaten",
    pending: "to collect",
    keyboard:
      "Use arrows and Enter. For food, press 1 for ground, 2 for water, 3 for roof or 4 for tree.",
  },
};
const modes: Tool[] = ["food", "flower", "lamp", "pet"];
export function IslandScene({ locale }: { locale: PortfolioLocale }) {
  const sim = useContext(IslandContext)!;
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<ReturnType<typeof islandView> | null>(null),
    cursor = useRef<Tile | null>(null);
  const angle = useRef(0),
    [tool, setTool] = useState<Tool>("food");
  const [eaten, pending, , phase, active] = useSyncExternalStore(
    sim.subscribe,
    sim.snapshot,
    () => "0/0/0/awake/0",
  ).split("/");
  const w = words[locale],
    index = modes.indexOf(tool);
  const name = (
    locale === "es"
      ? ["Miga", "Pato", "Ardilla", "Rana"]
      : ["Miga", "Duck", "Squirrel", "Frog"]
  )[Number(active)];
  useEffect(() => {
    const el = canvas.current!,
      query = matchMedia("(prefers-reduced-motion: reduce)");
    let leave: (() => void) | undefined;
    const draw = () =>
      view.current?.draw(sim.world, cursor.current, query.matches);
    function resize() {
      if (!leave) return;
      const rect = el.getBoundingClientRect(),
        ratio = Math.min(
          devicePixelRatio || 1,
          1.5,
          Math.sqrt(620000 / (rect.width * rect.height || 1)),
        );
      el.width = Math.max(1, Math.round(rect.width * ratio));
      el.height = Math.max(1, Math.round(rect.height * ratio));
      if (el.getContext("2d")) view.current = islandView(el, angle.current);
      draw();
    }
    function visible(on: boolean) {
      if (on && !leave) {
        leave = sim.enter(draw);
        resize();
      }
      if (!on && leave) {
        leave();
        leave = undefined;
        view.current = null;
      }
    }
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => visible(entry.isIntersecting))
        : null;
    if (io) io.observe(el);
    else visible(true);
    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(el);
    window.addEventListener("resize", resize);
    return () => {
      leave?.();
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener("resize", resize);
      view.current = null;
    };
  }, [sim]);
  function point(clientX: number, clientY: number) {
    const el = canvas.current!,
      r = el.getBoundingClientRect();
    return (
      view.current?.pick(
        ((clientX - r.left) * el.width) / r.width,
        ((clientY - r.top) * el.height) / r.height,
        tool === "food",
      ) ?? null
    );
  }
  function highlight(t: Tile | null) {
    if (cursor.current === t) return;
    cursor.current = t;
    view.current?.draw(
      sim.world,
      t,
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  }
  function act(t: Tile) {
    sim.place(t, tool);
  }
  return (
    <section
      className="miga-scene miga-hero"
      id="arcade"
      aria-label={w.title[0]}
    >
      <div className="miga-stage">
        <canvas
          ref={canvas}
          role="button"
          tabIndex={0}
          aria-label={w[tool] + ". " + w.keyboard}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse")
              highlight(point(e.clientX, e.clientY));
          }}
          onPointerLeave={() => highlight(null)}
          onClick={(e) => {
            const t = point(e.clientX, e.clientY);
            if (t) act(t);
          }}
          onKeyDown={(e) => {
            if (tool === "food" && ["1", "2", "3", "4"].includes(e.key)) {
              e.preventDefault();
              const spots: Tile[] = [
                grid.get("1,1")!,
                { x: 6.8, z: 2, h: -0.65, walk: false, surface: "water" },
                { x: -1, z: -2.68, h: 2.225, walk: false, surface: "roof" },
                { x: -3.75, z: -2.18, h: 3.53, walk: false, surface: "tree" },
              ];
              highlight(spots[Number(e.key) - 1]);
              return;
            }
            const delta: Record<string, number[]> = {
              ArrowLeft: [-1, 0],
              ArrowRight: [1, 0],
              ArrowUp: [0, -1],
              ArrowDown: [0, 1],
            };
            const current = cursor.current?.walk
              ? cursor.current
              : grid.get("1,1")!;
            if (delta[e.key]) {
              e.preventDefault();
              const [x, z] = delta[e.key];
              const t = grid.get(key({ x: current.x + x, z: current.z + z }));
              if (t?.walk) highlight(t);
            }
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              act(cursor.current ?? current);
            }
          }}
        />
        <button
          className="miga-rotate"
          aria-label={w.rotate}
          title={w.rotate}
          onClick={(event) => {
            angle.current += 1;
            event.currentTarget.style.rotate = angle.current * 90 + "deg";
            const instant = matchMedia(
              "(prefers-reduced-motion: reduce)",
            ).matches;
            view.current?.rotate(instant);
            cursor.current = null;
            view.current?.draw(sim.world, null, instant);
          }}
        >
          ⟳
        </button>
        <span className="miga-count" aria-live="polite">
          {phase === "done"
            ? locale === "es"
              ? "Los cuatro duermen"
              : "All four are asleep"
            : phase === "nesting"
              ? name +
                (locale === "es" ? " busca dónde dormir" : " is finding a bed")
              : phase === "arriving"
                ? (locale === "es" ? "Llega " : "Arriving · ") + name
                : name + " · " + eaten + "/" + sleepAfter}
        </span>
      </div>
      <div className="miga-controls">
        <div>
          <h2>{w.title[0]}</h2>
          <p>
            {tool === "food"
              ? locale === "es"
                ? "Deja una empanada en el agua, el techo o un árbol."
                : "Drop an empanada in the water, on the roof or in a tree."
              : w.hint[index]}{" "}
            {Number(pending) > 0 && (
              <span>
                ({pending} {w.pending})
              </span>
            )}
          </p>
        </div>
        <div className="miga-buttons">
          <button
            onClick={() =>
              phase === "done" && tool === "food"
                ? sim.restart()
                : act(meadow[Math.floor(Math.random() * meadow.length)])
            }
          >
            {phase === "done" && tool === "food"
              ? locale === "es"
                ? "Nueva ronda"
                : "New round"
              : w[tool]}
          </button>
          <button
            disabled={phase !== "awake"}
            className="miga-mode"
            onClick={() => sim.toss()}
          >
            {locale === "es" ? "Lanzar ovillo" : "Toss yarn"}
          </button>
          <select
            aria-label={locale === "es" ? "Acción en la isla" : "Island action"}
            value={tool}
            onChange={(e) => setTool(e.target.value as Tool)}
          >
            {modes.map((mode) => (
              <option key={mode} value={mode}>
                {w[mode]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}

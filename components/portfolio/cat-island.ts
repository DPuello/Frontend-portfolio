export type Point = { x: number; z: number };
export type Tile = Point & {
  h: number;
  walk: boolean;
  surface?: "water" | "tree" | "roof";
};
export type Block = [
  number,
  number,
  number,
  number,
  number,
  number,
  string,
  number?,
];
export type Tool = "food" | "flower" | "lamp" | "pet";
export const key = (p: Point) => p.x + "," + p.z;
const hash = (x: number, z: number) =>
  Math.abs(Math.sin(x * 19.37 + z * 73.12) * 931.3) % 1;
export const tiles: Tile[] = [];
export const grid = new Map<string, Tile>();
const scenery: Block[] = [];
const box = (...b: Block) => scenery.push(b);
for (let x = -6; x <= 6; x++)
  for (let z = -5; z <= 5; z++) {
    const r = (x / 6.65) ** 2 + (z / 5.55) ** 2;
    if (r > 1.03) continue;
    const h = r > 0.76 ? 0 : 0.38;
    const tile = { x, z, h, walk: true };
    tiles.push(tile);
    grid.set(key(tile), tile);
    const noise = hash(x, z);
    box(x, h - 0.55, z, 0.999, 1.08, 0.999, r > 0.76 ? "#bb804d" : "#824733");
    box(
      x,
      h - 0.09,
      z,
      1,
      0.2,
      1,
      r > 0.76
        ? noise > 0.45
          ? "#ffdfac"
          : "#efd098"
        : noise > 0.72
          ? "#a2d96e"
          : noise > 0.35
            ? "#94ce64"
            : "#9ed168",
    );
    if (r < 0.72 && noise > 0.78)
      box(x + 0.2, h + 0.06, z, 0.09, 0.11, 0.1, "#e5ed9b");
  }
export const ground = scenery.splice(0);
function decorate(x: number, z: number) {
  const t = grid.get(key({ x, z }))!;
  t.walk = false;
  return t.h;
}
function tree(x: number, z: number, pine: boolean) {
  const h = decorate(x, z);
  box(x, h + 0.92, z, 0.42, 1.84, 0.46, "#603728");
  box(x - 0.26, h + 1.28, z, 0.7, 0.26, 0.23, "#824733");
  const colors = pine
    ? ["#277461", "#398d69", "#80bf6e"]
    : ["#478c49", "#76b94c", "#9fd856"];
  if (pine) {
    for (let i = 0; i < 4; i++)
      box(
        x,
        h + 1.32 + i * 0.54,
        z,
        2.08 - i * 0.46,
        0.72,
        2.08 - i * 0.46,
        [colors[0], colors[1], "#52a46c", colors[2]][i],
      );
    return;
  }
  for (let i = 0; i < 4; i++)
    box(
      x - 0.74 + i * 0.44,
      h + 1.94 + (i % 2) * 0.38,
      z + 0.82,
      0.23,
      0.23,
      0.2,
      i % 2 ? "#ed8734" : "#9fd856",
    );
  box(x, h + 1.98, z, 1.8, 1.05, 1.55, colors[0]);
  box(x - 0.48, h + 2.17, z + 0.14, 1.4, 0.83, 1.38, colors[1]);
  box(x + 0.25, h + 2.76, z - 0.18, 1.38, 0.78, 1.2, colors[2]);
}
tree(-4, -2, true);
tree(-5, 0, false);
tree(4, -2, false);
tree(3, -4, true);
for (const x of [-2, -1, 0]) for (const z of [-3, -2]) decorate(x, z);
box(-1, 1.08, -2.65, 2.55, 1.4, 1.58, "#ffedbd");
box(-1, 1.85, -2.68, 2.86, 0.33, 1.9, "#af4526");
box(-1, 2.1, -2.68, 2.4, 0.25, 1.48, "#e46532");
box(-1.8, 2.47, -2.95, 0.4, 0.73, 0.44, "#824733");
box(-1, 1.12, -1.84, 1.65, 0.76, 0.09, "#285360");
box(-1, 0.79, -1.63, 2.2, 0.19, 0.47, "#bb804d");
for (let i = 0; i < 7; i++)
  box(
    -2.05 + i * 0.35,
    1.65,
    -1.53,
    0.35,
    0.22,
    0.68,
    i % 2 ? "#fff1c6" : "#ed6c33",
  );
for (const x of [-1.5, -0.95, -0.45])
  box(x, 0.96, -1.57, 0.29, 0.14, 0.22, "#f5b748");
for (let i = 0; i < 4; i++)
  box(4.4 + i * 0.37, 0.04, 2.9, 0.34, 0.18, 1.25, "#bb804d");
for (const x of [4.4, 5.5])
  for (const z of [2.4, 3.4]) box(x, -0.31, z, 0.15, 0.8, 0.15, "#603728");

export const terrain = scenery;
export const meadow = tiles.filter((t) => t.walk);
function route(from: Point, to: Tile) {
  const start = grid.get(
    key({ x: Math.round(from.x), z: Math.round(from.z) }),
  )!;
  const queue = [start],
    prev = new Map<Tile, Tile | null>([[start, null]]);
  for (let i = 0; i < queue.length; i++) {
    const t = queue[i];
    if (t === to) break;
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const n = grid.get(key({ x: t.x + dx, z: t.z + dz }));
      if (n?.walk && !prev.has(n)) {
        prev.set(n, t);
        queue.push(n);
      }
    }
  }
  const path: Tile[] = [];
  if (prev.has(to))
    for (let t: Tile | null = to; t && t !== start; t = prev.get(t) ?? null)
      path.unshift(t);
  return path;
}
export const sleepAfter = 6;
function animal(x: number, z: number) {
  return {
    x,
    z,
    height: grid.get(key({ x, z }))?.h ?? 0,
    heading: 0,
    speed: 0,
    steps: 0,
  };
}
export const species = ["cat", "duck", "squirrel", "frog"] as const;
export const beds = [
  grid.get("2,2")!,
  grid.get("4,1")!,
  grid.get("-3,-1")!,
  grid.get("-2,3")!,
];
export function nearestLand(p: Point) {
  return meadow.reduce((a, b) =>
    Math.hypot(a.x - p.x, a.z - p.z) <= Math.hypot(b.x - p.x, b.z - p.z)
      ? a
      : b,
  );
}
export function makeIsland() {
  const animals = [animal(1, 1), animal(5, 2), animal(-5, 1), animal(-2, 4)];
  const state = {
    animals,
    cat: animals[0],
    duck: animals[1],
    active: 0,
    phase: "awake" as "awake" | "nesting" | "arriving" | "done",
    meals: [0, 0, 0, 0],
    naps: [0, 0, 0, 0],
    time: 0,
    rest: 0,
    chew: 0,
    joy: 0,
    growth: 0,
    motion: "walk" as "walk" | "swim" | "jump" | "climb" | "flap",
    effort: 0,
    play: 0,
    foods: [] as Tile[],
    plants: new Map<string, { tile: Tile; tool: "flower" | "lamp" }>(),
    yarn: null as Tile | null,
    yarnFrom: { x: 0, z: 0 },
    yarnRoll: 1,
  };
  let path: Tile[] = [],
    goal: Tile | null = null,
    idle = 1.5,
    batted = false;
  let trip: null | {
    shore: Tile;
    food: Tile;
    progress: number;
    duration: number;
  } = null;
  let arrival = 0;
  let toyContact: Tile | null = null;
  function place(tile: Tile, tool: Tool) {
    if (tool === "pet") {
      state.joy = 1.3;
      return;
    }
    if (tool === "food") {
      if (state.phase !== "done" && state.foods.length < 32)
        state.foods.push(tile);
      return;
    }
    if (tile.walk) state.plants.set(key(tile), { tile, tool });
  }
  function toss() {
    if (state.phase !== "awake") return;
    const actor = animals[state.active];
    state.yarnFrom = { x: actor.x, z: actor.z };
    state.yarn = meadow[Math.floor(Math.random() * meadow.length)];
    state.yarnRoll = 0;
    batted = false;
    toyContact = null;
    state.play = 0;
  }
  function eat() {
    state.foods.shift();
    state.meals[state.active]++;
    state.chew = 0.7;
  }
  function step(dt: number, roam: boolean) {
    state.time += dt;
    const ease = (rate: number) => 1 - Math.exp(-rate * dt);
    state.joy = Math.max(0, state.joy - dt);
    state.play = Math.max(0, state.play - dt);
    state.yarnRoll = Math.min(
      1,
      state.yarnRoll + dt * (state.active === 2 ? 1.05 : 1.85),
    );
    state.growth += (state.meals[0] - state.growth) * ease(3);
    for (let i = 0; i < animals.length; i++)
      if (i < state.active || state.phase === "done")
        state.naps[i] += (1 - state.naps[i]) * ease(3);
    if (state.phase === "done") return;
    const i = state.active,
      a = animals[i];
    if (state.phase === "arriving") {
      arrival = Math.min(1, arrival + dt / 2);
      const t = arrival * arrival * (3 - 2 * arrival),
        b = beds[i];
      a.x = b.x + (i === 1 ? 3 : -2) * (1 - t);
      a.z = b.z + 1.5 * (1 - t);
      a.height = b.h * t + (i === 3 ? 0.9 * Math.sin(Math.PI * t) : 0);
      a.steps += dt * 2;
      if (arrival === 1) {
        state.phase = "awake";
        state.motion = "walk";
      }
      return;
    }
    if (trip) {
      const { shore, food, duration } = trip;
      const before = trip.progress;
      trip.progress = Math.min(2, trip.progress + dt / duration);
      const u = trip.progress <= 1 ? trip.progress : 2 - trip.progress,
        t = u * u * (3 - 2 * u);
      a.x = shore.x + (food.x - shore.x) * t;
      a.z = shore.z + (food.z - shore.z) * t;
      state.effort = Math.sin(Math.PI * u);
      a.height =
        shore.h +
        (food.h - shore.h) * t +
        state.effort *
          (state.motion === "jump" ? 1.15 : state.motion === "flap" ? 0.72 : 0);
      a.steps += dt * (state.motion === "climb" ? 3 : 2);
      const heading =
        Math.atan2(food.x - shore.x, food.z - shore.z) +
        (trip.progress > 1 ? Math.PI : 0);
      a.heading +=
        Math.atan2(
          Math.sin(heading - a.heading),
          Math.cos(heading - a.heading),
        ) * ease(8);
      if (before < 1 && trip.progress >= 1) eat();
      if (trip.progress >= 2) {
        trip = null;
        state.motion = "walk";
        state.effort = 0;
        goal = null;
      }
      return;
    }
    if (state.chew > 0) {
      state.chew = Math.max(0, state.chew - dt);
      if (!state.chew && state.meals[i] >= sleepAfter) {
        state.phase = "nesting";
        state.yarn = null;
      }
      return;
    }
    if (toyContact) {
      if (state.play > 0.05) return;
      if (!batted) {
        const origin = toyContact;
        const range = [2.7, 2.1, 1.8, 3.2][i];
        const nearby = meadow.filter((p) => {
          const d = Math.hypot(p.x - origin.x, p.z - origin.z);
          return d > 1 && d <= range;
        });
        state.yarnFrom = origin;
        state.yarnRoll = 0;
        state.yarn =
          nearby[Math.floor(Math.random() * nearby.length)] ?? origin;
        batted = true;
      } else state.yarn = null;
      toyContact = null;
    }
    const food = state.foods[0];
    let next = state.phase === "nesting" ? beds[i] : (food ?? state.yarn);
    if (!next && !goal && roam && (idle -= dt) <= 0)
      next = meadow[Math.floor(Math.random() * meadow.length)];
    if (next && goal !== next) {
      goal = next;
      const stop = next.walk ? next : nearestLand(next);
      path = route(a, stop);
      if (!path.length) path.push(stop);
    }
    const pace =
      state.phase === "nesting" ? 1.25 : food || state.yarn ? 2.9 : 1.12;
    a.speed += ((goal ? pace : 0) - a.speed) * ease(6);
    state.rest += ((goal ? 0 : 1) - state.rest) * ease(5);
    let remaining = dt * a.speed;
    while (remaining > 0 && path.length) {
      const p = path[0],
        dx = p.x - a.x,
        dz = p.z - a.z,
        d = Math.hypot(dx, dz),
        travel = Math.min(d, remaining);
      if (d > 0.001) {
        a.x += (dx * travel) / d;
        a.z += (dz * travel) / d;
        const turn = Math.atan2(dx, dz) - a.heading;
        a.heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * ease(11);
      }
      a.height += (p.h - a.height) * ease(9);
      a.steps += travel;
      remaining -= travel;
      if (d <= travel + 0.001) path.shift();
      else break;
    }
    if (!goal || path.length) return;
    if (state.phase === "nesting") {
      if (i === species.length - 1) {
        state.phase = "done";
        state.foods.length = 0;
      } else {
        state.active++;
        arrival = 0;
        state.phase = "arriving";
      }
    } else if (goal === food) {
      if (food.walk) eat();
      else {
        const shore = nearestLand(food);
        state.motion =
          food.surface === "water"
            ? "swim"
            : i === 1
              ? "flap"
              : food.surface === "tree" && i !== 3
                ? "climb"
                : "jump";
        trip = {
          shore,
          food,
          progress: 0,
          duration:
            0.65 +
            Math.hypot(food.x - shore.x, food.z - shore.z, food.h - shore.h) *
              0.17,
        };
      }
    } else if (goal === state.yarn) {
      state.play = 1.05;
      state.joy = 0.7;
      toyContact = goal;
    }
    goal = null;
    idle = 2.2;
  }
  return {
    state,
    step,
    place,
    toss,
    busy: () =>
      !!trip ||
      state.phase === "arriving" ||
      state.phase === "nesting" ||
      state.chew > 0 ||
      state.play > 0,
  };
}
export type Island = ReturnType<typeof makeIsland>;

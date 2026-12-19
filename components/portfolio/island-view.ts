import {
  grid,
  ground,
  key,
  meadow,
  terrain,
  type Block,
  type Island,
  type Tile,
} from "./cat-island";

const shadows = new Map<string, string[]>();
function paint(hex: string) {
  let value = shadows.get(hex);
  if (!value) {
    const c = parseInt(hex.slice(1), 16);
    value = [1, 0.82, 0.64].map(
      (k) =>
        "rgb(" +
        [c >> 16, (c >> 8) & 255, c & 255]
          .map((v) => Math.round(v * k))
          .join(",") +
        ")",
    );
    shadows.set(hex, value);
  }
  return value;
}

export function islandView(canvas: HTMLCanvasElement, angle: number) {
  const ctx = canvas.getContext("2d")!;
  const w = canvas.width,
    h = canvas.height;
  const size = Math.min(w / 17.4, h / 11.7),
    ox = w * 0.5,
    oy = h * 0.6;
  let yaw = (((angle % 4) + 0.53) * Math.PI) / 2,
    cs = Math.cos(yaw),
    sn = Math.sin(yaw);
  function project(x: number, y: number, z: number) {
    return [
      ox + (x * cs - z * sn) * size,
      oy + ((x * sn + z * cs) * 0.48 - y * 0.89) * size,
    ];
  }
  function depth(b: Block) {
    return b[0] * sn + b[2] * cs + b[1] * 0.56;
  }
  function drawBlock(c: CanvasRenderingContext2D, b: Block) {
    const [x, y, z, bw, bh, bd, color, heading = 0] = b;
    const cos = Math.cos(heading),
      sin = Math.sin(heading);
    function vertex(px: number, py: number, pz: number) {
      if (!heading) return project(px, py, pz);
      const dx = px - x,
        dz = pz - z;
      return project(x + dx * cos + dz * sin, py, z + dz * cos - dx * sin);
    }
    const x1 = x - bw / 2,
      x2 = x + bw / 2,
      z1 = z - bd / 2,
      z2 = z + bd / 2,
      top = y + bh / 2,
      bottom = y - bh / 2;
    const a = vertex(x1, top, z1),
      d = vertex(x2, top, z1),
      e = vertex(x2, top, z2),
      f = vertex(x1, top, z2);
    function face(points: number[][], fill: string) {
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < 4; i++) c.lineTo(points[i][0], points[i][1]);
      c.closePath();
      c.fill();
    }
    const palette = paint(color),
      xf = Math.sin(yaw - heading) > 0 ? x2 : x1,
      zf = Math.cos(yaw - heading) > 0 ? z2 : z1;
    face(
      [
        vertex(xf, top, z1),
        vertex(xf, top, z2),
        vertex(xf, bottom, z2),
        vertex(xf, bottom, z1),
      ],
      palette[2],
    );
    face(
      [
        vertex(x1, top, zf),
        vertex(x2, top, zf),
        vertex(x2, bottom, zf),
        vertex(x1, bottom, zf),
      ],
      palette[1],
    );
    face([a, d, e, f], palette[0]);
  }
  function ellipse(
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    rx: number,
    ry: number,
    color: string,
  ) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  }
  const base = document.createElement("canvas");
  base.width = w;
  base.height = h;
  const bg = base.getContext("2d")!;
  ellipse(bg, ox, oy + size * 0.68, size * 6.95, size * 3.2, "#289d9f");
  ellipse(bg, ox, oy + size * 0.55, size * 6.62, size * 3.13, "#57cfcf");
  for (let i = 0; i < 46; i++) {
    const x = (((i * 173 + 22) % 997) / 997) * w,
      y = (((i * 277 + 87) % 811) / 811) * h;
    bg.fillStyle = i % 3 ? "#d6faf0" : "#5dd5ce";
    bg.fillRect(x, y, size * (0.2 + (i % 4) * 0.14), size * 0.052);
  }
  const water = document.createElement("canvas");
  water.width = w;
  water.height = h;
  water.getContext("2d")!.drawImage(base, 0, 0);
  const floor = [...ground];
  function paintGround() {
    bg.clearRect(0, 0, w, h);
    bg.drawImage(water, 0, 0);
    floor.sort((a, b) => depth(a) - depth(b)).forEach((b) => drawBlock(bg, b));
  }
  paintGround();
  const props = [...terrain].sort((a, b) => depth(a) - depth(b));
  // Bake each fixed prop once so moving animals can still pass behind individual blocks.
  function bake() {
    return props.map((b) => {
      const [x, y] = project(b[0], b[1], b[2]);
      const halfW =
        Math.ceil((size * (Math.abs(cs) * b[3] + Math.abs(sn) * b[5])) / 2) + 2;
      const halfH =
        Math.ceil(
          (size *
            ((Math.abs(sn) * b[3] + Math.abs(cs) * b[5]) * 0.48 +
              b[4] * 0.89)) /
            2,
        ) + 2;
      const left = Math.floor(x - halfW),
        top = Math.floor(y - halfH);
      const image = document.createElement("canvas");
      image.width = halfW * 2 + 2;
      image.height = halfH * 2 + 2;
      const layer = image.getContext("2d")!;
      layer.translate(-left, -top);
      drawBlock(layer, b);
      return { image, left, top, depth: depth(b) };
    });
  }
  let sprites = bake();
  let startAngle = angle,
    goal = angle,
    started = 0;
  function rotate(instant: boolean) {
    startAngle = angle;
    goal += 1;
    started = performance.now();
    if (instant) updateAngle(1);
  }
  function updateAngle(t: number) {
    angle = startAngle + (goal - startAngle) * t * t * (3 - 2 * t);
    yaw = (((angle % 4) + 0.53) * Math.PI) / 2;
    sn = Math.sin(yaw);
    cs = Math.cos(yaw);
    paintGround();
    if (t === 1) {
      angle = goal;
      props.sort((a, b) => depth(a) - depth(b));
      sprites = bake();
    }
  }
  function pick(px: number, py: number, allowSpecial = true): Tile {
    const horizontal = (px - ox) / size;
    function plane(y: number) {
      const forward = ((py - oy) / size + y * 0.89) / 0.48;
      return {
        x: horizontal * cs + forward * sn,
        z: forward * cs - horizontal * sn,
      };
    }
    // Intersect the orthographic ray with the actual boxes, including their side faces.
    const origin = plane(0),
      dx = (sn * 0.89) / 0.48,
      dz = (cs * 0.89) / 0.48;
    let front = -Infinity,
      hit: Tile | null = null;
    const intersect = (b: Block, prop: boolean) => {
      const [x, y, z, bw, bh, bd] = b;
      const ax = (x - bw / 2 - origin.x) / dx,
        bx = (x + bw / 2 - origin.x) / dx;
      const az = (z - bd / 2 - origin.z) / dz,
        bz = (z + bd / 2 - origin.z) / dz;
      const near = Math.min(y + bh / 2, Math.max(ax, bx), Math.max(az, bz));
      if (
        near <= front ||
        near < Math.max(y - bh / 2, Math.min(ax, bx), Math.min(az, bz))
      )
        return;
      const p = plane(near),
        tile = grid.get(key({ x: Math.round(p.x), z: Math.round(p.z) }));
      if (prop && y > 1.6 && allowSpecial) {
        const roof = x >= -2.4 && x <= 0.4 && z < -1.4;
        hit = {
          ...p,
          h: y + bh / 2,
          walk: false,
          surface: roof ? "roof" : "tree",
        };
      } else hit = tile?.walk ? tile : null;
      front = near;
    };
    ground.forEach((b) => intersect(b, false));
    terrain.forEach((b) => intersect(b, true));
    if (hit) return hit;
    if (front === -Infinity && allowSpecial) {
      const p = plane(-0.65);
      return { ...p, h: -0.65, walk: false, surface: "water" };
    }
    const p = plane(Number.isFinite(front) ? front : 0);
    return meadow.reduce((a, b) =>
      Math.hypot(a.x - p.x, a.z - p.z) <= Math.hypot(b.x - p.x, b.z - p.z)
        ? a
        : b,
    );
  }
  function draw(world: Island, hover: Tile | null, reduced: boolean) {
    if (angle !== goal)
      updateAngle(
        reduced ? 1 : Math.min(1, (performance.now() - started) / 560),
      );
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(base, 0, 0);
    const s = world.state,
      blocks: Block[] = [];
    function add(...b: Block) {
      blocks.push(b);
    }
    if (hover?.walk) {
      const [x, y] = project(hover.x, hover.h + 0.03, hover.z);
      ellipse(ctx, x, y, size * 0.45, size * 0.2, "#fff3ba");
    }
    s.plants.forEach(({ tile: t, tool }) => {
      if (tool === "flower") {
        add(t.x, t.h + 0.22, t.z, 0.09, 0.45, 0.1, "#479967");
        for (const [dx, dz] of [
          [0, 0.15],
          [0, -0.15],
          [0.15, 0],
          [-0.15, 0],
        ])
          add(t.x + dx, t.h + 0.44, t.z + dz, 0.2, 0.16, 0.2, "#eb81ad");
        add(t.x, t.h + 0.51, t.z, 0.19, 0.13, 0.19, "#ffe391");
      } else {
        add(t.x, t.h + 0.46, t.z, 0.16, 0.92, 0.16, "#966952");
        add(t.x, t.h + 1, t.z, 0.4, 0.42, 0.4, "#ffdd80");
        add(t.x, t.h + 1.26, t.z, 0.5, 0.13, 0.5, "#706185");
      }
    });
    s.foods.forEach((t, i) => {
      const float =
        t.surface === "water" && !reduced
          ? Math.sin(s.time * 3 + t.x) * 0.065
          : 0;
      const x = t.x + 0.11 * Math.sin(i * 2),
        z = t.z + 0.09 * Math.cos(i);
      add(x, float + t.h + 0.15, z, 0.68, 0.21, 0.35, "#d79035");
      add(x, float + t.h + 0.29, z, 0.49, 0.16, 0.33, "#ffd170");
      add(x, float + t.h + 0.39, z, 0.26, 0.1, 0.25, "#ffe49c");
      for (const dx of [-0.17, 0, 0.17])
        add(x + dx, float + t.h + 0.28, z + 0.18, 0.08, 0.09, 0.06, "#b97836");
    });
    const cat = s.cat,
      duck = s.duck;
    const time = reduced ? 0 : s.time;
    const fat = 1 + 0.16 * s.growth;
    const [cx, cy] = project(cat.x, cat.height + 0.03, cat.z);
    ellipse(ctx, cx, cy, size * 0.72 * fat, size * 0.28 * fat, "#799973");
    function anatomy(actor: typeof cat) {
      const cos = Math.cos(actor.heading),
        sin = Math.sin(actor.heading);
      return (
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
        color: string,
      ) =>
        add(
          actor.x + x * cos + z * sin,
          actor.height +
            y * (1 - 0.35 * s.naps[s.animals.indexOf(actor)]) +
            (actor === s.animals[s.active] &&
            s.phase !== "done" &&
            !reduced &&
            s.active === 3 &&
            s.motion === "walk"
              ? Math.abs(Math.sin(actor.steps * 3)) * 0.23
              : 0),
          actor.z + z * cos - x * sin,
          w,
          h,
          d,
          color,
          actor.heading,
        );
    }
    const part = anatomy(cat);
    const asleep = s.active > 0 || s.phase === "done";
    const breath = Math.sin(time * (asleep ? 1.8 : 2.8)) * 0.026;
    const relax = s.naps[0],
      playing = !asleep && s.joy > 0,
      eating = !asleep && s.chew > 0;
    const stretch =
      reduced || asleep
        ? 0
        : s.rest * Math.pow(Math.max(0, Math.sin(time * 1.12)), 6);
    const nod = eating
      ? Math.sin((0.85 - s.chew) * 15) * 0.11 - 0.16
      : playing
        ? 0.08 * Math.sin(time * 8)
        : 0;
    const headY = 0.98 - 0.42 * relax + nod - 0.09 * stretch + breath;
    const headZ = 0.65 + 0.16 * stretch - 0.18 * relax;
    for (const side of [-1, 1])
      for (const end of [-1, 1]) {
        const stride =
          reduced || asleep
            ? 0
            : Math.sin(cat.steps * 5 + (side === end ? 0 : Math.PI)) *
              Math.min(1, cat.speed) *
              0.13;
        const knead =
          playing && !reduced && end === 1
            ? 0.08 * (1 + Math.sin(time * 12 + side * 2))
            : 0;
        part(
          side * 0.35,
          0.19 + knead,
          end * 0.41 + stride + (end === 1 ? 0.25 * stretch : 0),
          0.29,
          0.34,
          0.32,
          "#fff0ce",
        );
      }
    const belly = 0.62 - 0.19 * relax + breath;
    part(
      0,
      belly,
      0,
      0.96 * fat,
      0.73 * fat * (1 - 0.26 * relax),
      1.24,
      "#df8849",
    );
    for (const z of [-0.36, 0.04])
      part(
        0,
        belly + 0.36 * fat * (1 - 0.26 * relax),
        z,
        0.64 * fat,
        0.055,
        0.14,
        "#b9653b",
      );
    part(0, headY, headZ, 0.91, 0.79, 0.69, "#f1a159");
    const blink = asleep || playing || time % 4.1 > 3.94;
    for (const side of [-1, 1]) {
      part(side * 0.3, headY + 0.51, headZ - 0.06, 0.25, 0.32, 0.28, "#d8874d");
      part(side * 0.3, headY + 0.53, headZ + 0.09, 0.13, 0.16, 0.04, "#f5b2a4");
      part(
        side * 0.23,
        headY + 0.08,
        headZ + 0.36,
        blink ? 0.16 : 0.1,
        blink ? 0.04 : 0.14,
        0.08,
        "#493e48",
      );
      part(side * 0.16, headY - 0.12, headZ + 0.36, 0.3, 0.19, 0.1, "#fff1cf");
    }
    part(0, headY - 0.03, headZ + 0.44, 0.12, 0.09, 0.06, "#b56968");
    const sway = Math.sin(time * (playing ? 6 : 2)) * 0.19 * (1 - relax);
    part(sway * 0.4, 0.69 - 0.33 * relax, -0.8, 0.24, 0.24, 0.56, "#dc8147");
    part(
      sway + 0.23 * relax,
      0.94 - 0.56 * relax,
      -1,
      0.24,
      0.43,
      0.25,
      "#eaa05e",
    );
    part(
      sway * 1.4 + 0.39 * relax,
      1.19 - 0.78 * relax,
      -1,
      0.24,
      0.18,
      0.24,
      "#ffe7b7",
    );
    if (s.joy > 0) {
      const y = 1.72 + (1.6 - s.joy) * 0.25;
      const heart = anatomy(s.animals[s.active]);
      heart(0, y, 0.2, 0.21, 0.17, 0.15, "#f37b90");
      for (const side of [-1, 1])
        heart(side * 0.1, y + 0.1, 0.2, 0.15, 0.15, 0.15, "#ff9da6");
    }
    if (s.yarn) {
      const f = reduced ? 1 : 1 - (1 - s.yarnRoll) ** 2;
      const t = {
        x: s.yarnFrom.x + (s.yarn.x - s.yarnFrom.x) * f,
        z: s.yarnFrom.z + (s.yarn.z - s.yarnFrom.z) * f,
        h:
          s.yarn.h + [0.18, 0.85, 0.37, 0.55][s.active] * Math.sin(Math.PI * f),
      };
      if (s.play > 0 && s.yarnRoll >= 1) {
        const a = s.animals[s.active],
          beat = Math.sin(Math.PI * (1 - s.play / 1.05));
        const reach = [0.55, 0.64, 0.37, 0.88][s.active];
        t.x = a.x + Math.sin(a.heading) * reach;
        t.z = a.z + Math.cos(a.heading) * reach;
        if (s.active === 1) t.h = a.height + 0.46 + beat * 0.22;
        if (s.active === 2) t.h = a.height + 0.34 + beat * 0.13;
        if (s.active === 3) {
          t.x -= Math.sin(a.heading) * beat * 0.47;
          t.z -= Math.cos(a.heading) * beat * 0.47;
        }
      }
      add(t.x, t.h + 0.23, t.z, 0.42, 0.42, 0.42, "#b887d3");
      add(t.x, t.h + 0.24, t.z + 0.22, 0.28, 0.08, 0.035, "#f1c4f5");
      add(t.x + 0.29, t.h + 0.055, t.z, 0.4, 0.06, 0.07, "#a976bd");
    }
    if (asleep) {
      const duckPart = anatomy(duck);
      const peck =
        s.active === 1 && s.play > 0
          ? Math.sin((1.05 - s.play) * 12) * 0.18
          : 0;
      const bird: typeof duckPart = (x, y, z, w, h, d, c) =>
          duckPart(x, y + (z > 0.2 ? peck : 0), z, w, h, d, c),
        waddle = Math.sin(duck.steps * 6) * 0.065 * (reduced ? 0 : 1);
      bird(0, 0.42, 0, 0.68, 0.52, 0.9, "#fff4cc");
      bird(
        0,
        0.85 + (s.chew > 0 ? 0.075 * Math.sin(time * 16) : 0),
        0.29,
        0.49,
        0.48,
        0.5,
        "#fff7d9",
      );
      bird(0, 0.78, 0.58, 0.38, 0.13, 0.25, "#ee9b48");
      for (const side of [-1, 1]) {
        bird(
          side * 0.235,
          0.92,
          0.43,
          0.06,
          s.naps[1] > 0.5 ? 0.025 : 0.09,
          0.1,
          "#3f4148",
        );
        const flap =
          s.active === 1 && s.motion === "flap" && !reduced
            ? Math.abs(Math.sin(time * 16))
            : 0.05;
        bird(
          side * (0.34 + 0.23 * flap),
          0.43 + 0.38 * flap,
          -0.06,
          0.14 + 0.35 * flap,
          0.29,
          0.53,
          "#e4cfa4",
        );
        bird(
          side * 0.18,
          0.11,
          0.08 + side * waddle,
          0.24,
          0.1,
          0.3,
          "#e7974d",
        );
      }
      bird(0, 0.55, -0.49, 0.32, 0.22, 0.23, "#fff7d9");
    }
    if (s.active >= 2) {
      const a = s.animals[2],
        p = anatomy(a),
        roll =
          s.active === 2 && s.play > 0 ? Math.sin((1.05 - s.play) * 11) : 0;
      const climb =
        s.active === 2 && s.motion === "climb" ? Math.sin(time * 14) * 0.15 : 0;
      p(0, 0.55, 0, 0.58, 0.78, 0.67, "#b97549");
      p(0, 0.94, 0.28, 0.59, 0.5, 0.55, "#d99858");
      p(0, 0.53, 0.31, 0.34, 0.5, 0.11, "#ffdab1");
      for (const side of [-1, 1]) {
        p(side * 0.19, 1.26, 0.19, 0.16, 0.22, 0.17, "#9e593e");
        p(
          side * 0.24,
          1,
          0.49,
          0.09,
          s.naps[2] > 0.5 ? 0.032 : 0.1,
          0.1,
          "#392f37",
        );
        p(
          side * 0.29,
          0.53 + side * (climb + roll * 0.12),
          0.34,
          0.16,
          0.19,
          0.28,
          "#db995f",
        );
        p(side * 0.22, 0.13, -0.02, 0.25, 0.19, 0.35, "#b47651");
      }
      p(0, 0.82, 0.58, 0.18, 0.14, 0.13, "#664450");
      p(0, 0.45, -0.52, 0.37, 0.36, 0.6, "#bc784f");
      p(roll * 0.08, 0.83, -0.79, 0.58, 0.79, 0.46, "#ca8457");
      p(roll * 0.12, 1.29, -0.63, 0.52, 0.32, 0.53, "#edb77d");
    }
    if (s.active >= 3) {
      const p = anatomy(s.animals[3]),
        flick = s.play > 0 ? Math.max(0, Math.sin((1.05 - s.play) * 9)) : 0;
      p(0, 0.32, 0, 0.78, 0.48, 0.75, "#77a954");
      p(0, 0.52, 0.32, 0.85, 0.38, 0.53, "#97c774");
      p(0, 0.27, 0.49, 0.61, 0.15, 0.25, "#d2dfa2");
      for (const side of [-1, 1]) {
        p(side * 0.28, 0.76, 0.4, 0.25, 0.22, 0.23, "#a6cf79");
        p(
          side * 0.28,
          0.77,
          0.53,
          0.13,
          s.naps[3] > 0.5 ? 0.03 : 0.12,
          0.05,
          "#353951",
        );
        p(side * 0.45, 0.18, -0.25, 0.34, 0.29, 0.51, "#589762");
        p(side * 0.39, 0.11, 0.37, 0.25, 0.13, 0.36, "#9dc574");
      }
      if (flick > 0.03)
        p(
          0,
          0.43,
          0.63 + flick * 0.45,
          0.09,
          0.07,
          0.12 + flick * 0.9,
          "#ea889a",
        );
    }
    if (s.motion === "swim") {
      const a = s.animals[s.active],
        offset = reduced ? 0 : Math.sin(time * 5) * 0.08;
      for (const side of [-1, 1])
        add(
          a.x + side * (0.54 + offset),
          a.height + 0.08,
          a.z,
          0.17,
          0.04,
          0.65,
          "#d5f3ea",
        );
    }
    if (s.active === 2 && s.motion === "swim") {
      const raft = anatomy(s.animals[2]);
      raft(0, 0.02, 0, 0.72, 0.19, 1.32, "#a47d59");
      raft(0.22, 0.08, 0.15, 0.07, 0.08, 0.62, "#d9b98b");
    }
    if (angle !== goal) blocks.push(...props);
    blocks.sort((a, b) => depth(a) - depth(b));
    let i = 0;
    if (angle === goal)
      for (const prop of sprites) {
        while (i < blocks.length && depth(blocks[i]) < prop.depth)
          drawBlock(ctx, blocks[i++]);
        ctx.drawImage(prop.image, prop.left, prop.top);
      }
    while (i < blocks.length) drawBlock(ctx, blocks[i++]);
    if (hover?.surface) {
      const [x, y] = project(hover.x, hover.h + 0.06, hover.z);
      ctx.strokeStyle = "#fff4be";
      ctx.lineWidth = Math.max(1, size * 0.055);
      ctx.beginPath();
      ctx.ellipse(x, y, size * 0.36, size * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (asleep) {
      for (let n = 0; n < (s.phase === "done" ? 4 : s.active); n++) {
        const sleeper = s.animals[n];
        const [x, y] = project(sleeper.x, sleeper.height + 1.55, sleeper.z);
        ctx.fillStyle = "#525474";
        ctx.font = "bold " + Math.round(size * 0.42) + "px monospace";
        ctx.fillText("z Z", x, y + Math.sin(time * 1.5) * 2);
      }
    }
  }
  return { draw, pick, rotate };
}

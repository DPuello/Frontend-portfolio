type Block = {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  colors: string[];
};
const palettes = new Map<string, string[]>();
function block(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: string,
): Block {
  let colors = palettes.get(color);
  if (!colors) {
    const hex = parseInt(color, 16);
    colors = [1, 0.78, 0.58].map(
      (light) =>
        "rgb(" +
        [hex >> 16, (hex >> 8) & 255, hex & 255]
          .map((c) => Math.round(c * light))
          .join(",") +
        ")",
    );
    palettes.set(color, colors);
  }
  return { x, y, z, w, h, d, colors };
}
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));
export const gates = [
  [0, 5],
  [-3, 6],
  [3, 7],
  [5, 5],
  [1, 4],
  [-4, 7],
  [-6, 5],
  [0, 6],
  [5, 8],
  [2, 4],
  [-4, 5],
  [0, 7],
];
const depth = (i: number) => 24 + i * 19;

function landscape() {
  const blocks: Block[] = [];
  let seed = 72;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const add = (...args: Parameters<typeof block>) =>
    blocks.push(block(...args));
  for (let z = -10; z < 320; z += 9) {
    for (const side of [-1, 1]) {
      const x = side * (12 + rand() * 11),
        level = 1 + rand() * 5;
      for (let k = -2; k <= 2; k++) {
        const top = level - Math.abs(k) * 0.65 + rand();
        add(x + k * 2.1, top - 3, z, 2.12, 6, 6, "977885");
        add(x + k * 2.1, top - 1.1, z, 2.14, 2.3, 6.05, "bd967b");
        add(
          x + k * 2.1,
          top + 0.25,
          z,
          2.16,
          0.65,
          6.1,
          rand() > 0.4 ? "81c181" : "adc975",
        );
        if (rand() > 0.38) {
          const tz = z + rand() * 3 - 1.5;
          add(x + k * 2.1, top + 1.2, tz, 0.48, 1.7, 0.48, "805a53");
          for (let tier = 0; tier < 3; tier++)
            add(
              x + k * 2.1,
              top + 2 + tier * 0.75,
              tz,
              2.6 - tier * 0.7,
              1.15,
              2.6 - tier * 0.7,
              ["357b70", "489780", "72af84"][tier],
            );
        }
      }
      if (rand() > 0.52) {
        add(x + side * 8, level + 7, z + 3, 6, 0.8, 2, "fff1cf");
        add(x + side * 8 + 1, level + 7.7, z + 3, 2.5, 0.8, 1.8, "fff6df");
      }
      if (z % 3 === 2 && side === 1) {
        add(x, level + 2, z, 2.6, 4, 2.6, "fff0cd");
        add(x, level + 3.8, z, 2.7, 0.7, 2.7, "db654e");
        add(x, level + 4.8, z, 1.8, 1.2, 1.8, "ffdc7b");
        add(x, level + 5.5, z, 2.9, 0.4, 2.9, "635775");
      }
    }
    add(Math.sin(z) * 3, -3, z, 5, 0.12, 0.35, "a7e7d6");
  }
  return blocks;
}

export function createFlight() {
  const terrain = landscape();
  let x = 0,
    y = 5,
    z = 0,
    camX = 0,
    camY = 5,
    next = 0,
    score = 0,
    bank = 0,
    time = 0;
  const rings = gates.map(([gx, gy], i) =>
    Array.from({ length: 16 }, (_, k) => {
      const a = (k * Math.PI) / 8;
      return block(
        gx + Math.cos(a) * 2.35,
        gy + Math.sin(a) * 2.35,
        depth(i),
        0.72,
        0.72,
        0.66,
        k % 4 === 0 ? "fff1aa" : "ffa638",
      );
    }),
  );
  const keySet = new Set<string>();
  let target: { x: number; y: number } | null = null;
  function step(dt: number) {
    if (next >= gates.length) return null;
    time += dt;
    const previousX = x;
    if (target) {
      x += clamp(target.x - x, -dt * 11, dt * 11);
      y += clamp(target.y - y, -dt * 9, dt * 9);
    } else {
      x += dt * 10 * (Number(keySet.has("right")) - Number(keySet.has("left")));
      y += dt * 8 * (Number(keySet.has("up")) - Number(keySet.has("down")));
    }
    x = clamp(x, -8, 8);
    y = clamp(y, 2.3, 9.5);
    if (dt > 0)
      bank +=
        (clamp((x - previousX) / dt, -10, 10) * 0.035 - bank) *
        (1 - Math.exp(-dt * 8));
    camX += (x * 0.82 - camX) * (1 - Math.exp(-dt * 4));
    camY += (y * 0.65 + 1.75 - camY) * (1 - Math.exp(-dt * 4));
    z += dt * (9 + next * 0.22);
    if (z >= depth(next)) {
      const [gx, gy] = gates[next];
      const hit = Math.hypot(x - gx, y - gy) <= 2.1;
      if (hit) score++;
      next++;
      return { hit, score, passed: next, done: next === gates.length };
    }
    return null;
  }
  function draw(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    reduced = false,
  ) {
    const focal = Math.min(width * 0.89, height * 1.2),
      cy = height * 0.43,
      eyeY = camY + 4.6,
      eyeZ = z - 10;
    const project = (px: number, py: number, pz: number) => {
      const dz = pz - eyeZ,
        dy = py - eyeY,
        dist = dz * 0.962 - dy * 0.272;
      return [
        width * 0.5 + ((px - camX) * focal) / dist,
        cy - ((dy * 0.962 + dz * 0.272) * focal) / dist,
      ];
    };
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#9996dc");
    sky.addColorStop(0.43, "#ffd2a6");
    sky.addColorStop(0.64, "#a4ded3");
    sky.addColorStop(1, "#419eab");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#fff0b2";
    ctx.fillRect(width * 0.72, height * 0.09, height * 0.115, height * 0.115);
    for (let layer = 0; layer < 2; layer++) {
      ctx.fillStyle = layer ? "#a1adc2" : "#c6adbb";
      ctx.beginPath();
      ctx.moveTo(0, height * 0.41);
      for (let n = 0; n <= 32; n++) {
        const peak =
          height *
          (0.29 +
            0.053 * Math.sin(n * 0.75 + layer) +
            0.033 * Math.cos(n * 1.3 + layer));
        ctx.lineTo((n * width) / 32, peak);
        ctx.lineTo(((n + 1) * width) / 32, peak);
      }
      ctx.lineTo(width, height * 0.41);
      ctx.closePath();
      ctx.fill();
    }
    const visible = terrain.filter(
      (b) =>
        b.z > eyeZ + 3 &&
        b.z < z + 84 &&
        Math.abs(b.x - camX) < (((b.z - eyeZ) * width) / focal) * 0.58 + 5,
    );
    for (
      let i = Math.max(0, next - 1);
      i < Math.min(next + 4, rings.length);
      i++
    )
      if (depth(i) > eyeZ + 2) visible.push(...rings[i]);
    const part = (
      dx: number,
      dy: number,
      dz: number,
      w: number,
      h: number,
      d: number,
      c: string,
    ) =>
      visible.push(
        block(x + dx, y + dy - (reduced ? 0 : bank * dx), z + dz, w, h, d, c),
      );
    // Twin-boom courier plane with a voxel fox in the open cockpit.
    part(0, 0, 0, 0.98, 0.74, 2.75, "e26c45");
    part(0, 0.12, 1.35, 0.85, 0.64, 0.66, "ffbc65");
    part(0, -0.12, 0.18, 4.45, 0.23, 0.82, "ed9b54");
    for (const s of [-1, 1]) {
      part(s * 1.87, -0.1, 0.18, 0.36, 0.27, 0.85, "fff0c2");
      part(s * 0.94, -0.02, -0.44, 0.45, 0.46, 1.95, "bd5843");
      part(s * 0.94, 0.25, -1.37, 0.24, 0.88, 0.63, "f08a4e");
      part(
        s * 0.94,
        -0.04,
        -1.48,
        0.26,
        0.25,
        reduced ? 0.5 : 0.6 + 0.18 * Math.sin(time * 23),
        "ffdc92",
      );
      part(s * 0.3, 1.18, -0.15, 0.23, 0.43, 0.32, "ac573e");
    }
    part(0, 0.69, -0.12, 0.87, 0.76, 0.76, "f09a54");
    part(0, 0.53, -0.53, 0.68, 0.33, 0.16, "fff0cc");
    part(0, 0.76, -0.55, 0.75, 0.13, 0.12, "604657");
    part(0, 0.02, -1.36, 2.32, 0.18, 0.55, "ffc777");
    visible.sort((a, b) => (b.z - a.z) * 0.962 - (b.y - a.y) * 0.272);
    function face(points: number[][], color: string) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < 4; i++) ctx.lineTo(points[i][0], points[i][1]);
      ctx.closePath();
      ctx.fill();
    }
    for (const b of visible) {
      const l = b.x - b.w / 2,
        r = b.x + b.w / 2,
        t = b.y + b.h / 2,
        bt = b.y - b.h / 2,
        f = b.z - b.d / 2,
        bk = b.z + b.d / 2;
      if ((f - eyeZ) * 0.962 - (t - eyeY) * 0.272 < 0.6) continue;
      const a = project(l, t, f),
        c = project(r, t, f),
        e = project(l, bt, f),
        g = project(r, bt, f);
      face([a, c, g, e], b.colors[1]);
      const edge = camX < b.x ? l : r;
      if (camX < l || camX > r)
        face(
          [
            project(edge, t, f),
            project(edge, t, bk),
            project(edge, bt, bk),
            project(edge, bt, f),
          ],
          b.colors[2],
        );
      if (eyeY > t)
        face([a, c, project(r, t, bk), project(l, t, bk)], b.colors[0]);
      else if (eyeY < bt)
        face([e, g, project(r, bt, bk), project(l, bt, bk)], b.colors[2]);
    }
  }
  return {
    step,
    draw,
    keys: keySet,
    steer: (tx: number, ty: number) => {
      target = { x: clamp(tx, -8, 8), y: clamp(ty, 2.3, 9.5) };
    },
    keyboard: () => {
      target = null;
    },
    position: () => ({ x, y }),
  };
}

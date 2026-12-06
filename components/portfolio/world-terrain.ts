import { landmarkBlocks, type Landmark } from "./landmark-model";

export type WorldBlock = {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: string;
};
export type WorldPoint = { x: number; y: number; z: number };

const waterLevel = 0.24;
const starts = [
  { x: -11, z: 4, landmark: "campus" },
  { x: -5, z: -8, landmark: "studio" },
  { x: 11, z: 4, landmark: "district" },
] as const satisfies ReadonlyArray<{
  x: number;
  z: number;
  landmark: Landmark;
}>;

const routeControls = [
  [-11, 4],
  [-9, 1],
  [-10, -3],
  [-6, -5],
  [-5, -8],
  [-3, -4],
  [1, -2],
  [5, -2],
  [8, 0],
  [11, 4],
] as const;

function noise(x: number, z: number) {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function river(z: number) {
  return 2.7 + Math.sin(z * 0.15) * 2.5 + z * 0.12;
}

export function terrainHeight(x: number, z: number) {
  const bank = Math.abs(x - river(z));
  if (bank < 1.65 + Math.sin(z * 0.23) * 0.65) return -0.55;
  const ridge =
    Math.exp(-((x + 16) ** 2 / 74 + (z + 15) ** 2 / 59)) * 8 +
    Math.exp(-((x - 17) ** 2 / 66 + (z + 13) ** 2 / 78)) * 9 +
    Math.exp(-((x - 2) ** 2 / 145 + (z + 22) ** 2 / 24)) * 7;
  let height =
    1.4 +
    Math.min(bank * 0.23, 1.8) +
    ridge +
    Math.sin(x * 0.33 + z * 0.21) * 0.76 +
    Math.cos(z * 0.49 - x * 0.22) * 0.48;
  for (const place of starts) {
    const distance = Math.hypot((x - place.x) * 0.86, z - place.z);
    const weight = Math.max(0, Math.min(1, (7 - distance) / 2.7));
    height += ((place.landmark === "studio" ? 3.6 : 2.25) - height) * weight;
  }
  return Math.max(0.65, Math.round(height * 2) / 2);
}

export function createWorld() {
  const solid: WorldBlock[] = [];
  const water: WorldBlock[] = [];
  const clouds: WorldBlock[] = [];
  const path: WorldBlock[] = [];
  const sparks: WorldBlock[] = [];
  const palette = ["#689454", "#7ea35d", "#597f57", "#94a666", "#5b8e67"];
  const block = (
    items: WorldBlock[],
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) => items.push({ x, y, z, w, h, d, color });

  for (let z = -25; z <= 24; z++) {
    for (let x = -26; x <= 26; x++) {
      const height = terrainHeight(x, z);
      const v = noise(x, z);
      if (height < 0) {
        block(
          water,
          x,
          waterLevel,
          z,
          1.02,
          0.13,
          1.02,
          v > 0.78 ? "#479fb2" : v > 0.35 ? "#3d899f" : "#3c839b",
        );
        if (v > 0.87)
          block(sparks, x, waterLevel + 0.12, z, 0.36, 0.045, 0.095, "#c7f4df");
        continue;
      }
      const bank = Math.abs(x - river(z)) < 3.15;
      const color =
        height > 7.3
          ? v > 0.51
            ? "#a19baf"
            : "#817f9b"
          : bank
            ? v > 0.35
              ? "#b3ad7d"
              : "#92a074"
            : palette[Math.floor(v * palette.length)];
      block(
        solid,
        x,
        (height - 3.4) / 2,
        z,
        1.004,
        height + 3.4,
        1.004,
        height > 6.3 ? "#77728b" : "#777267",
      );
      block(solid, x, height - 0.18, z, 1.007, 0.38, 1.007, color);
      const clearing =
        starts.some((p) => Math.hypot(x - p.x, z - p.z) < 5.2) ||
        routeControls.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2);
      if (!clearing && !bank && height < 7.8 && v > 0.937) {
        const crown = noise(x + 53, z + 11);
        const size = 0.68 + crown * 0.68;
        block(
          solid,
          x,
          height + size * 0.5,
          z,
          0.18 * size,
          size,
          0.18 * size,
          "#795f59",
        );
        block(
          solid,
          x,
          height + size * 1.14,
          z,
          size,
          size * 0.74,
          size,
          crown > 0.85 ? "#d99cac" : "#457e69",
        );
        block(
          solid,
          x - 0.13,
          height + size * 1.65,
          z + 0.02,
          size * 0.63,
          size * 0.62,
          size * 0.62,
          crown > 0.85 ? "#e9b3b6" : "#67a17a",
        );
      } else if (height < 5.7 && !bank && v < 0.052) {
        block(
          solid,
          x + 0.21,
          height + 0.19,
          z + 0.29,
          0.16,
          0.17,
          0.16,
          v > 0.025 ? "#e5b07d" : "#cf9ac8",
        );
      }
    }
  }

  const anchors = starts.map(({ x, z, landmark }) => {
    const base = terrainHeight(x, z) + 0.22;
    const scale = 1.1;
    for (const item of landmarkBlocks(landmark)) {
      // The buildings keep their courtyard and trees, while the valley supplies their foundations.
      if (item.y < 0.12) continue;
      block(
        solid,
        x + item.x * scale,
        base + item.y * scale,
        z + item.z * scale,
        item.w * scale,
        item.h * scale,
        item.d * scale,
        item.color,
      );
    }
    return { x, y: base + (landmark === "studio" ? 4.55 : 4.35), z };
  });

  for (let i = 0; i < routeControls.length - 1; i++) {
    const [x, z] = routeControls[i];
    const [endX, endZ] = routeControls[i + 1];
    const length = Math.hypot(endX - x, endZ - z);
    for (let distance = 0; distance < length; distance += 0.55) {
      const px = x + ((endX - x) * distance) / length;
      const pz = z + ((endZ - z) * distance) / length;
      const surface = terrainHeight(Math.round(px), Math.round(pz));
      if (surface > 0)
        block(path, px, surface + 0.055, pz, 0.39, 0.14, 0.39, "#f6c990");
    }
  }

  const bridgeZ = -2;
  const left = river(bridgeZ) - 2.7;
  for (let i = 0; i < 13; i++) {
    const x = left + i * 0.45;
    block(
      solid,
      x,
      1.52,
      bridgeZ,
      0.46,
      0.29,
      0.96,
      i % 2 ? "#b38669" : "#c09977",
    );
    for (const side of [-1, 1])
      block(solid, x, 1.82, bridgeZ + side * 0.46, 0.46, 0.1, 0.1, "#e0b38f");
    if (i % 4 === 0)
      block(solid, x, 0.71, bridgeZ, 0.22, 1.55, 0.55, "#9c8275");
    block(path, x, 1.71, bridgeZ, 0.24, 0.13, 0.24, "#ffd6a1");
  }

  const fallZ = -21;
  for (let i = 0; i < 7; i++) {
    const x = river(fallZ) + (i - 3) * 0.29;
    const height = 4.8 + (i % 3) * 0.36;
    block(
      water,
      x,
      height / 2 + 0.17,
      fallZ,
      0.3,
      height,
      0.23,
      i % 2 ? "#62bcd1" : "#78d3dc",
    );
    block(sparks, x, height + 0.22, fallZ + 0.08, 0.26, 0.075, 0.32, "#dffbed");
    block(
      sparks,
      x,
      0.46 + (i % 3) * 0.13,
      fallZ + 0.25,
      0.24,
      0.12,
      0.5,
      "#ccf9ed",
    );
  }

  for (let i = 0; i < 22; i++) {
    const z = -25 + noise(i, 15) * 42;
    const x = -21 + noise(i, 9) * 44;
    const y = terrainHeight(x, z);
    if (y > 0)
      block(
        sparks,
        x,
        y + 1.4 + noise(i, 17) * 2.9,
        z,
        0.09,
        0.09,
        0.09,
        i % 2 === 0 ? "#f9dc9b" : "#ddc0ee",
      );
  }

  for (let i = 0; i < 6; i++) {
    const x = -24 + i * 9;
    const z = -24 - noise(i, 20) * 6;
    const y = 10 + noise(i, 21) * 4;
    const color = i % 2 === 0 ? "#ffceb8" : "#dec7df";
    block(clouds, x, y, z, 5 + noise(i, 9) * 3, 0.54, 1.8, color);
    block(clouds, x - 0.4, y + 0.45, z + 0.13, 3.7, 0.51, 1.3, color);
    block(clouds, x + 0.3, y - 0.22, z + 0.36, 3, 0.45, 1.4, color);
  }
  return { solid, water, clouds, sparks, path, anchors };
}

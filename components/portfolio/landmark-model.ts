export type Landmark = "campus" | "studio" | "district";
type Block = {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: string;
};

export function landmarkBlocks(landmark: Landmark) {
  const blocks: Block[] = [];
  const block = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) => blocks.push({ x, y, z, w, h, d, color });
  const cube = (x: number, y: number, z: number, color: string, size = 0.46) =>
    block(x, y, z, size, size, size, color);

  const grass = ["#769f63", "#8eae64", "#5e925e", "#6fa273", "#a2ac69"];
  for (let x = -6; x <= 6; x++) {
    for (let z = -6; z <= 6; z++) {
      const r = Math.hypot(x, z);
      if (r > 7.25 || (r > 6.3 && (x * x + z * 11 + 64) % 5 === 0)) continue;
      const road = Math.abs(x) <= 1 && z > 1;
      const g = grass[(x * x + z * z + 2 * z + 45) % grass.length];
      const height = 0.4 + ((x * x + z * z) % 4) * 0.19;
      block(
        x * 0.58,
        -height / 2 - 0.08,
        z * 0.58,
        0.58,
        height,
        0.58,
        (x + z) % 3 === 0 ? "#646071" : "#7b686b",
      );
      block(x * 0.58, 0, z * 0.58, 0.581, 0.19, 0.581, road ? "#e8b780" : g);
    }
  }

  function tree(x: number, z: number, color: string, size = 1) {
    block(x, 0.5 * size, z, 0.19 * size, 0.85 * size, 0.19 * size, "#836557");
    cube(x, 1.07 * size, z, color, 0.82 * size);
    cube(x + 0.15 * size, 1.52 * size, z + 0.04 * size, color, 0.57 * size);
    cube(x - 0.25 * size, 0.92 * size, z + 0.15 * size, "#6fbd89", 0.48 * size);
  }
  tree(-2.7, 1.45, "#419d7a");
  tree(2.25, 2.25, "#ca85a4", 0.92);
  tree(-2.6, -1.9, "#51a18b", 0.7);
  tree(2.7, -1.6, "#48a59c", 0.9);
  for (let i = 0; i < 16; i++) {
    const angle = i * 2.39996;
    const radius = 2.8 + (i % 3) * 0.28;
    cube(
      Math.sin(angle) * radius,
      0.19,
      Math.cos(angle) * radius,
      i % 2 ? "#ffc38a" : "#b899ef",
      0.15,
    );
  }

  function windows(
    x: number,
    z: number,
    count: number,
    y: number,
    tint: string,
  ) {
    for (let i = 0; i < count; i++) {
      block(x + (i - (count - 1) / 2) * 0.4, y, z, 0.19, 0.3, 0.055, tint);
    }
  }
  function roof(
    x: number,
    y: number,
    z: number,
    width: number,
    depth: number,
    palette: string[],
  ) {
    for (let level = 0; level < 4; level++) {
      block(
        x,
        y + level * 0.17,
        z,
        width,
        0.18,
        depth - level * 0.3,
        palette[level % palette.length],
      );
    }
  }

  if (landmark === "campus") {
    const brick = "#d59777";
    block(0, 0.89, -1.2, 4.2, 1.57, 1.52, brick);
    windows(0, -0.42, 9, 1.19, "#ffe2a0");
    roof(0, 1.73, -1.2, 4.43, 1.85, ["#bd654b", "#d3785d", "#e48b62"]);
    for (const side of [-1, 1]) {
      block(side * 1.76, 0.48, 0.12, 0.72, 0.8, 1.47, brick);
      roof(side * 1.76, 0.96, 0.13, 0.83, 1.55, ["#ad5b4a", "#cd7858"]);
    }
    block(0, 1.45, -0.96, 0.81, 2.68, 0.8, "#efb386");
    windows(0, -0.54, 1, 2.39, "#805974");
    block(0, 2.93, -0.96, 0.86, 0.36, 0.86, "#bd715b");
    cube(0, 3.16, -0.96, "#f4c792", 0.31);
    block(0, 0.2, 0.76, 1.02, 0.17, 0.83, "#a1dae1");
    cube(0, 0.35, 0.76, "#e6ffff", 0.28);
  } else if (landmark === "studio") {
    block(0, 0.9, -0.93, 4.1, 1.58, 1.7, "#ad81a2");
    block(0, 1.51, -0.86, 2.15, 1.96, 1.95, "#c492a8");
    windows(0, 0.13, 5, 1.89, "#ffe897");
    windows(0, 0.01, 10, 1.01, "#ffcc8e");
    roof(0, 2.57, -0.86, 2.38, 2.18, ["#5f62aa", "#8f8ada", "#b0a2e8"]);
    for (const side of [-1, 1]) {
      roof(side * 1.55, 1.74, -0.93, 1.12, 1.99, [
        "#635998",
        "#8a7dcc",
        "#bc9bd4",
      ]);
    }
    for (let i = 0; i < 5; i++)
      block((i - 2) * 0.52, 0.09, 1.19, 0.48, 0.22, 0.36, "#6ec5cc");
    for (const side of [-1, 1]) {
      block(side * 0.56, 0.36, 1.19, 0.17, 0.55, 0.35, "#e4aa80");
      cube(side * 0.56, 0.71, 1.19, "#fff1b0", 0.16);
    }
    block(0, 0.53, 1.19, 1.2, 0.16, 0.37, "#d3a084");
  } else {
    const towers = [
      { x: -1.48, z: -0.8, h: 2.15, tone: "#e7bca0" },
      { x: -0.08, z: -1.24, h: 3.08, tone: "#a5afce" },
      { x: 1.24, z: -0.52, h: 1.82, tone: "#71c0b5" },
    ];
    for (const { x, z, h, tone } of towers) {
      block(x, h / 2 + 0.07, z, 1.16, h, 1.24, tone);
      block(x, h + 0.12, z, 1.25, 0.18, 1.34, "#dfd6c8");
      for (let y = 0.62; y < h - 0.1; y += 0.44)
        windows(x, z + 0.638, 3, y, y > 1.3 ? "#74e2f1" : "#fff3ab");
    }
    block(0.17, 0.93, 0.45, 1.24, 0.92, 0.16, "#565e8c");
    block(0.17, 0.93, 0.55, 1.1, 0.76, 0.05, "#56b6ee");
    for (let i = 0; i < 3; i++)
      block(
        -0.16 + i * 0.28,
        0.79 + i * 0.13,
        0.584,
        0.24,
        0.13,
        0.03,
        "#b4f9fb",
      );
    block(0.17, 0.37, 0.46, 0.28, 0.62, 0.2, "#6c799b");
  }
  return blocks;
}

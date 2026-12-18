import * as T from "three";

export type Region = "village" | "experience" | "about" | "contact";
export const destinations = ["projects", "experience", "about"] as const;
export const surfaces = {
  village: 0xade080,
  experience: 0xd5ecd1,
  about: 0xe4eff5,
  contact: 0xa4e6e4,
};

export function buildCoast(region: Region = "village") {
  const root = new T.Group();
  const backdrop = new T.Group();
  const box = new T.BoxGeometry();
  const lit = new T.MeshLambertMaterial();
  const flat = new T.MeshBasicMaterial();
  const batches = new Map<T.Group, Map<T.Material, [T.Matrix4, T.Color][]>>();
  const meshes: T.InstancedMesh[] = [];
  const parts: {
    object: T.Group;
    destination: string;
    joint: T.Group;
    kind: number;
  }[] = [];
  const crowns: T.Group[] = [],
    clouds: T.Group[] = [];
  const leaves: T.Group[] = [];
  const temp = new T.Object3D();
  let seed = 928;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function group(parent: T.Group, x: number, y: number, z: number) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function b(
    g: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    unlit = false,
  ) {
    const material = unlit ? flat : lit;
    let byMaterial = batches.get(g);
    if (!byMaterial) {
      byMaterial = new Map();
      batches.set(g, byMaterial);
    }
    let list = byMaterial.get(material);
    if (!list) {
      list = [];
      byMaterial.set(material, list);
    }
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    temp.updateMatrix();
    list.push([temp.matrix.clone(), new T.Color(c)]);
  }
  const village = region === "village",
    forest = region === "experience",
    alpine = region === "about",
    sea = region === "contact";
  const base = surfaces[region];
  const wood = 0x824733,
    timber = 0x603728,
    trim = 0xffedbd,
    glass = 0x285360;
  // Separate depth planes keep the horizon level and the foreground continuous.
  for (let i = -48; i <= 48; i++) {
    const x = i * 0.75;
    for (let layer = 0; layer < 2; layer++) {
      const wave =
        Math.sin(i * 0.22 + layer * 2.4) +
        0.55 * Math.sin(i * 0.46 + layer) +
        rand() * 0.38;
      const height =
        Math.round((alpine ? 2.9 + wave * 1.2 : 1.5 + wave * 0.65) * 3) / 3;
      const y =
        Math.max(0.3, height) * (layer ? 0.62 : 1) * (alpine ? 0.85 : 1);
      const z = layer ? -5.6 : -7.6;
      const c = alpine
        ? [0x90b2c6, 0x658ca0]
        : sea
          ? [0x89c9cc, 0x62aeaa]
          : [0x91cfbd, 0x65b291];
      b(backdrop, x, y / 2 - 1, z, 0.755, y + 2, 1.65, c[layer], true);
      if (alpine && y > 2.8)
        b(backdrop, x, y + 0.02, z, 0.76, 0.34, 1.66, 0xf6fdff, true);
    }
  }
  for (let k = 0; k < (village || sea ? 7 : 0); k++) {
    const cloud = group(
      backdrop,
      (k - 3) * 7.7 + 1,
      1.65 + rand() * 1.25,
      -8.8,
    );
    cloud.userData.x = cloud.position.x;
    clouds.push(cloud);
    for (let j = 0; j < 5; j++) {
      const h = [0.25, 0.48, 0.82, 0.54, 0.27][j];
      b(cloud, (j - 2) * 0.63, h / 2, 0, 0.65, h, 0.72, 0xfffef3, true);
      b(cloud, (j - 2) * 0.63, -0.05, 0.04, 0.65, 0.13, 0.74, 0xe1f6f6, true);
    }
  }
  // All landscape blocks use fixed coordinates. A natural edge leads into the reading surface.
  b(root, 0, -0.52, 10, 78, 0.94, 32, base, true);
  for (let i = -38; i <= 38; i++) {
    const x = i * 0.9;
    const end = 7 + Math.round(1.35 * Math.sin(i * 0.32) + rand() * 1.6);
    for (let j = -5; j <= end; j++) {
      const path =
        !sea && !alpine && Math.abs(j - 2 - Math.sin(x * 0.44) * 0.73) < 0.78;
      const bank =
        sea && (x < -4 + Math.sin(j) * 1.3 || x > 11 - Math.sin(j)) && j < 4;
      const palette = sea
        ? bank
          ? [0xefd098, 0xffdfac]
          : [0x4dc7c6, 0x5dd5ce, 0x57cfcf]
        : alpine
          ? [0x9cbac0, 0xabcaca, 0xa2c1c4]
          : forest
            ? [0x79bb82, 0x68aa76, 0x76b880]
            : [0x94ce64, 0xa2d96e, 0x9ed168, 0x9ad35f];
      const c = path
        ? [0xedc688, 0xf3d19b, 0xeac68e][Math.floor(rand() * 3)]
        : palette[Math.floor(rand() * palette.length)];
      const top = j >= end - 1 ? base : c;
      b(root, x, -0.12, j, 0.902, 0.245, 1.005, top, true);
      if (j < end - 1 && rand() < 0.24)
        b(
          root,
          x + 0.2,
          0.012,
          j,
          0.33,
          0.018,
          0.12,
          sea ? 0xc1f5e8 : path ? 0xd9b37b : alpine ? 0xd6e4e7 : 0xbde681,
          true,
        );
      if (!sea && !path && !alpine && j > 3 && j < end - 1 && rand() < 0.29) {
        for (let l = 0; l < 3; l++) {
          const h = 0.09 + rand() * 0.19;
          b(root, x + l * 0.1, h / 2, j, 0.065, h, 0.065, 0x478847);
          if (l === 1)
            b(
              root,
              x + 0.1,
              h,
              j,
              0.16,
              0.13,
              0.13,
              rand() > 0.5 ? 0xfffbdf : 0xff9e4d,
              true,
            );
        }
      }
    }
  }
  function tree(x: number, z: number, s: number, pine = false) {
    b(
      root,
      x + 0.39 * s,
      0.018,
      z + 0.28,
      1.85 * s,
      0.02,
      0.96 * s,
      forest ? 0x488467 : 0x67a551,
      true,
    );
    b(root, x, 0.85 * s, z, 0.36 * s, 1.7 * s, 0.38 * s, wood);
    const crown = group(root, x, 1.12 * s, z);
    crown.scale.setScalar(s);
    crowns.push(crown);
    if (pine) {
      for (let j = 0; j < 4; j++)
        b(
          crown,
          0,
          j * 0.52,
          0,
          2.08 - j * 0.46,
          0.72,
          2.08 - j * 0.46,
          [0x277461, 0x398d69, 0x52a46c, 0x80bf6e][j],
        );
    } else {
      b(crown, 0, 0.6, 0, 2.25, 1.22, 1.84, 0x478c49);
      b(crown, -0.44, 1.23, 0, 1.92, 0.85, 1.65, 0x76b94c);
      b(crown, 0.69, 0.9, 0.14, 1.26, 0.89, 1.88, 0x63ad47);
      b(crown, -0.32, 1.74, -0.1, 1.35, 0.34, 1.13, 0x9fd856);
      for (let n = 0; n < 8; n++)
        b(
          crown,
          rand() * 1.97 - 1,
          0.45 + rand() * 0.7,
          0.94,
          0.24,
          0.22,
          0.19,
          n % 3 ? 0x589d40 : 0xe88337,
        );
    }
    if (Math.abs(x) < 14 && leaves.length < 16) {
      const leaf = group(root, x, 1.5 * s, z + 0.92);
      leaf.userData = { x, s };
      leaves.push(leaf);
      b(leaf, 0, 0, 0, 0.17, 0.065, 0.13, 0xe8b944);
    }
  }
  if (!sea)
    for (let i = -17; i <= 17; i++) {
      const x = i * 1.9;
      if (
        (alpine && Math.sin(i * 1.32) > 0.14) ||
        forest ||
        (village && (Math.abs(x) > 11 || Math.abs(Math.abs(x) - 3.8) < 0.65))
      )
        tree(
          x + rand() * 0.6,
          -3.4 + rand() * 1.1,
          (0.5 + rand() * 0.53) * (alpine ? 0.78 : 1),
          forest || alpine,
        );
    }
  if (alpine) {
    for (const x of [-12, -9, 1.5, 8, 10.4, 13])
      tree(x, 0.3 + rand(), 0.85 + rand() * 0.48, true);
    for (let j = 0; j < 15; j++) {
      const x = -4.1 + j * 0.53;
      b(root, x, 0.029, 1.9 + j * 0.3, 0.85, 0.04, 0.62, 0xd6e4e7, true);
    }
    for (let j = 0; j < 18; j++) {
      const x = rand() * 27 - 13.5;
      b(root, x, 0.14, 3 + rand() * 3, 0.45, 0.27, 0.52, 0x82999f);
    }
  }
  if (village)
    for (const x of [-12.6, -4.35, 4.5, 12.2])
      tree(x, -0.8, 1.12 + rand() * 0.3);
  if (forest)
    for (const x of [-13, -9, -7, -2, 1, 9, 12])
      tree(x, 0.2, 0.88 + rand() * 0.6, true);
  function windowPane(g: T.Group, x: number, y: number, z: number) {
    b(g, x, y, z, 0.79, 0.86, 0.13, timber);
    b(g, x, y, z + 0.07, 0.62, 0.68, 0.09, glass);
    b(g, x, y, z + 0.13, 0.055, 0.68, 0.05, trim);
    b(g, x, y + 0.08, z + 0.13, 0.62, 0.055, 0.05, trim);
    b(g, x, y - 0.46, z + 0.08, 0.98, 0.13, 0.28, trim);
  }
  function house(kind: number, x: number, z: number) {
    const g = group(root, x, 0.04, z);
    g.rotation.y = kind === 2 ? 0.25 : -0.27;
    g.userData.destination = destinations[kind];
    b(
      root,
      x + 0.57,
      0.023,
      z + 0.38,
      4.42,
      0.028,
      3.08,
      alpine ? 0x7398a2 : forest ? 0x478265 : 0x699e4a,
      true,
    );
    b(g, 0, 0.11, 0, 3.84, 0.22, 3.04, 0xb28c64);
    let joint: T.Group;
    if (kind === 0) {
      b(g, 0, 1.14, 0, 3.44, 1.9, 2.55, 0xf2cb8d);
      for (const side of [-1, 1])
        b(g, side * 1.64, 1.16, 1.31, 0.16, 1.97, 0.17, wood);
      for (let j = 0; j < 6; j++) {
        b(
          g,
          0,
          2.13 + j * 0.185,
          0,
          4.04,
          0.21,
          3.26 - j * 0.55,
          j % 2 ? 0xd45f36 : 0xe37742,
        );
        for (let n = 0; n < 3; n++)
          b(
            g,
            -1.67 + n * 1.25 + (j % 2) * 0.27,
            2.23 + j * 0.185,
            1.54 - j * 0.275,
            0.28,
            0.022,
            0.16,
            0xf39654,
          );
      }
      b(g, 1.23, 2.96, -0.38, 0.49, 1.22, 0.48, wood);
      b(g, 1.23, 3.55, -0.38, 0.65, 0.2, 0.62, timber);
      windowPane(g, -0.75, 1.16, 1.31);
      b(g, 0.68, 0.95, 1.32, 0.91, 1.55, 0.16, wood);
      b(g, 0.68, 1.27, 1.42, 0.56, 0.46, 0.055, glass);
      b(g, 0.97, 0.81, 1.46, 0.12, 0.11, 0.08, 0xffd356);
      joint = group(g, 0, 1.98, 1.39);
      for (let j = 0; j < 9; j++) {
        const c = j % 2 ? trim : 0xe86439;
        b(joint, -1.6 + j * 0.4, 0, 0.44, 0.4, 0.14, 0.94, c);
        b(joint, -1.6 + j * 0.4, -0.14, 0.9, 0.4, 0.24, 0.12, c);
      }
      for (let j = 0; j < 3; j++)
        b(g, -1.43 + j * 0.46, 0.43, 1.77, 0.43, 0.42, 0.48, 0xb97942);
    } else if (kind === 1) {
      for (let j = 0; j < 7; j++)
        b(
          g,
          0,
          0.43 + j * 0.402,
          0,
          2.62 - j * 0.155,
          0.415,
          2.5 - j * 0.14,
          j % 2 ? 0xffe7b5 : 0xe4ca98,
        );
      for (let j = 0; j < 4; j++)
        b(
          g,
          0,
          3.08 + j * 0.23,
          0,
          2.32 - j * 0.53,
          0.25,
          2.32 - j * 0.53,
          0xb44b32,
        );
      b(g, 0, 0.75, 1.28, 0.74, 1.1, 0.15, wood);
      b(g, 0, 2.22, 1.23, 0.34, 0.34, 1.04, timber);
      joint = group(g, 0, 2.23, 1.8);
      for (let k = 0; k < 4; k++)
        for (let j = 0; j < 6; j++) {
          const v = 0.22 + j * 0.32,
            sign = k < 2 ? 1 : -1;
          const horizontal = k % 2 === 0;
          b(
            joint,
            horizontal ? v * sign : 0,
            horizontal ? 0 : v * sign,
            0,
            horizontal ? 0.33 : 0.12,
            horizontal ? 0.12 : 0.33,
            0.13,
            timber,
          );
          if (j > 0)
            b(
              joint,
              horizontal ? v * sign : -0.24 * sign,
              horizontal ? 0.24 * sign : v * sign,
              0,
              horizontal ? 0.28 : 0.38,
              horizontal ? 0.38 : 0.28,
              0.09,
              trim,
            );
        }
      b(joint, 0, 0, 0.12, 0.38, 0.38, 0.28, 0xd38f42);
    } else {
      b(g, 0, 1.05, 0, 3.35, 1.82, 2.64, 0xffdfad);
      b(g, 0, 1.97, 0, 3.76, 0.32, 3.04, wood);
      for (let j = 0; j < 5; j++)
        b(
          g,
          0,
          2.24 + j * 0.247,
          0,
          2.8 - j * 0.36,
          0.26,
          2.65 - j * 0.35,
          j % 2 ? 0x347875 : 0x459590,
        );
      windowPane(g, -0.89, 1.14, 1.35);
      b(g, 0.63, 0.96, 1.35, 0.78, 1.48, 0.17, wood);
      joint = group(g, 0.38, 2.91, 0.55);
      b(joint, 0, 0.29, 0.77, 0.52, 0.49, 1.83, 0x355063);
      b(joint, 0, 0.29, 1.69, 0.68, 0.65, 0.18, 0xf4bd54);
      b(joint, 0, 0.29, 1.81, 0.5, 0.46, 0.1, 0x84d8e4);
      joint.rotation.x = -0.29;
    }
    parts.push({ object: g, destination: destinations[kind], joint, kind });
  }
  if (village) {
    house(0, -8, 0);
    house(1, 0, -0.55);
    house(2, 8, 0);
  }
  if (forest) house(1, 5, -0.4);
  if (alpine) house(2, -4.8, 0);
  const lamp = group(root, 7, 3.67, 0);
  lamp.scale.x = 0.001;
  const boat = group(root, 1, 0, 2.2);
  if (sea) {
    b(boat, 0, 0.26, 0, 2.56, 0.38, 0.88, 0xae5036);
    b(boat, 0, 0.48, 0, 2.9, 0.12, 1.07, trim);
    b(boat, 0, 1.44, 0, 0.09, 2.14, 0.09, timber);
    for (let i = 0; i < 6; i++) {
      const w = 1.2 - i * 0.18;
      b(boat, -w / 2 - 0.08, 0.77 + i * 0.28, 0, w, 0.28, 0.14, trim);
      b(
        boat,
        w * 0.36 + 0.07,
        0.8 + i * 0.22,
        0,
        w * 0.72,
        0.22,
        0.1,
        0xffa349,
      );
    }
    b(boat, 0.28, 2.48, 0, 0.59, 0.21, 0.14, 0xe15330);
    for (let i = 0; i < 6; i++)
      b(
        root,
        7,
        0.3 + i * 0.56,
        0,
        2.05 - i * 0.16,
        0.57,
        2.05 - i * 0.16,
        i % 2 ? 0xe05e40 : trim,
      );
    b(root, 7, 3.34, 0, 2, 0.2, 2, glass);
    b(root, 7, 3.75, 0, 1.12, 0.7, 1.12, 0xffdb76, true);
    b(root, 7, 4.17, 0, 1.58, 0.21, 1.58, glass);
    b(root, 7, 4.36, 0, 0.98, 0.21, 0.98, glass);
    for (let j = 0; j < 5; j++)
      b(
        root,
        7,
        0.15 - j * 0.06,
        0,
        3 + j * 0.79,
        0.23,
        3 + j * 0.67,
        0x657b7e,
      );
    for (let j = 0; j < 5; j++)
      b(
        lamp,
        0.68 + j * 0.43,
        0,
        0,
        0.43,
        0.21 + j * 0.075,
        0.22 + j * 0.09,
        0xffefa3,
        true,
      );
    for (let j = 0; j < 48; j++)
      b(
        root,
        rand() * 7 - 2,
        0.06,
        rand() * 9 - 2,
        0.35 + rand() * 0.85,
        0.07,
        0.16,
        0xd6faf0,
        true,
      );
    for (let j = 0; j < 15; j++)
      b(root, -8 + j * 0.5, 0.32, 1, 0.475, 0.2, 1.66, 0xbb804d);
    for (let j = 0; j < 4; j++)
      b(root, -8 + j * 2, 0.35, 1.8, 0.25, 1.25, 0.26, wood);
  }
  // Vehicles are local groups so the entire trip only changes one transform.
  const carriage = group(root, 0, 0, forest ? 3.7 : 1.8);
  const steam: T.Group[] = [];
  if (forest) {
    for (let i = -42; i <= 42; i++)
      b(root, i * 0.54, 0.06, 3.7, 0.28, 0.095, 1.18, wood);
    for (const z of [3.34, 4.06]) b(root, 0, 0.13, z, 46, 0.095, 0.095, glass);
    for (const x of [-1.36, 1.36]) {
      b(carriage, x, 0.72, 0, 2.55, 0.62, 1.12, 0xce4830);
      b(carriage, x, 1.25, 0, 2.48, 0.68, 1.06, trim);
      b(carriage, x, 1.65, 0, 2.69, 0.18, 1.28, glass);
      for (const j of [-1, 0, 1])
        b(carriage, x + j * 0.74, 1.27, 0.54, 0.56, 0.47, 0.07, 0x316479);
      for (const j of [-1, 1]) {
        b(carriage, x + j * 0.87, 0.39, 0.48, 0.42, 0.43, 0.24, 0x283744);
        b(carriage, x + j * 0.87, 0.39, 0.61, 0.18, 0.18, 0.04, 0xfabb45);
      }
    }
    b(carriage, 2.24, 1.9, 0, 0.32, 0.43, 0.36, timber);
    for (let i = 0; i < 4; i++) {
      const puff = group(carriage, 0, 0, 0);
      b(puff, 0, 0, 0, 0.32, 0.34, 0.34, 0xfff6dc, true);
      steam.push(puff);
    }
  }
  if (alpine) {
    const cable = group(root, 5, 4.55, 1.8);
    cable.rotation.z = 0.11943;
    b(cable, 0, 0, 0, 19, 0.069, 0.08, glass);
    for (const x of [-2, 12]) {
      const h = 4.55 + (x - 5) * 0.12;
      b(root, x, h / 2, 1.8, 0.2, h, 0.3, glass);
      b(root, x, h, 1.8, 0.72, 0.26, 0.55, timber);
      b(root, x, 0.35, 1.8, 0.64, 0.7, 0.64, 0x647785);
    }
    b(carriage, 0, -0.38, 0, 0.14, 0.8, 0.14, glass);
    b(carriage, 0, -1.45, 0, 1.88, 1.42, 1.16, 0xe85330);
    b(carriage, 0, -1.27, 0, 1.95, 0.75, 1.21, 0x234b62);
    b(carriage, 0, -1.27, 0.62, 0.12, 0.76, 0.08, trim);
    b(carriage, 0, -0.78, 0, 2.12, 0.19, 1.36, 0xffbb41);
    for (let i = 0; i < 48; i++) {
      const x = rand() * 32 - 16;
      b(
        root,
        x,
        0.044,
        rand() * 4 + 2,
        0.33 + rand(),
        0.052,
        0.34,
        0xf6ffff,
        true,
      );
    }
  }
  if (sea) {
    for (const x of [-11, -9, 11, 13]) {
      b(root, x, 1.18, 0, 0.34, 2.36, 0.34, wood);
      for (const side of [-1, 1])
        for (let i = 0; i < 4; i++)
          b(
            root,
            x + side * (0.22 + i * 0.36),
            2.52 - 0.09 * i * i,
            0,
            0.52,
            0.3,
            0.68,
            i % 2 ? 0x60aa52 : 0x318060,
          );
      b(root, x, 2.8, 0, 0.52, 0.42, 0.54, 0x85c45a);
    }
    for (let i = 0; i < 9; i++)
      b(
        boat,
        -1.46 - i * 0.21,
        0.075,
        0.45 + i * 0.064,
        0.22,
        0.04,
        0.13,
        0xeafffa,
        true,
      );
  }
  const vehicle = sea ? boat : carriage;
  vehicle.userData.destination = "vehicle";
  let journey = 0;
  batches.forEach((materials, parent) =>
    materials.forEach((blocks, material) => {
      const mesh = new T.InstancedMesh(box, material, blocks.length);
      blocks.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color);
      });
      mesh.castShadow = mesh.receiveShadow = material === lit;
      parent.add(mesh);
      meshes.push(mesh);
    }),
  );
  // A shadow-only receiver preserves the exact grass palette in direct sunlight.
  const shadowMaterial = new T.ShadowMaterial({
    opacity: 0.26,
    color: 0x123e45,
  });
  const receiver = new T.Mesh(box, shadowMaterial);
  receiver.scale.set(52, 0.01, 16);
  receiver.position.set(0, 0.043, 0);
  receiver.receiveShadow = true;
  root.add(receiver);
  function animate(
    time: number,
    wind: number,
    quiet: boolean,
    active: boolean,
    travel: boolean,
    dt: number,
  ) {
    const goal = travel ? 1 : 0;
    journey = quiet
      ? goal
      : journey +
        Math.sign(goal - journey) *
          Math.min(Math.abs(goal - journey), dt / (sea ? 4 : 3));
    const progress = journey * journey * (3 - 2 * journey);
    if (forest) {
      carriage.position.x = -7 + 16 * progress;
      steam.forEach((puff, i) => {
        const t = (time * 0.68 + i * 0.25) % 1;
        puff.visible = !quiet;
        puff.position.set(
          2.24 - t * (travel ? 1.14 : -1.14),
          2.13 + t * 1.32,
          0,
        );
        puff.scale.setScalar(Math.sin(t * Math.PI) * 1.22);
      });
    }
    if (alpine) {
      carriage.position.x = 2 + 8 * progress;
      carriage.position.y = 4.55 + (carriage.position.x - 5) * 0.12;
      carriage.rotation.z = quiet
        ? 0
        : 0.028 * Math.sin(time * 1.75) +
          0.075 * Math.sin(journey * Math.PI * 2);
    }
    if (sea) {
      boat.position.x = -0.1 + 4.75 * progress;
      boat.position.z = 2.2 + 2.1 * progress;
    }
    backdrop.position.x = wind * 0.18;
    clouds.forEach((g, i) => {
      g.position.x =
        g.userData.x +
        Math.sin(time * 0.18 + i) * 0.55 +
        wind * (i % 2 ? 0.37 : -0.37);
      g.scale.x = 1 + Math.abs(wind) * 0.12;
    });
    crowns.forEach((g, i) => {
      g.rotation.z = quiet
        ? 0
        : Math.sin(time * 1.55 + i) * 0.038 + wind * 0.028;
    });
    leaves.forEach((g, i) => {
      const p = (time * 0.22 + i * 0.367) % 1;
      g.visible = !quiet && p < 0.8;
      g.position.x = g.userData.x + Math.sin(p * 9 + i) * 0.54 + p * 0.95;
      g.position.y = (0.8 - p) * 2.45 * g.userData.s + 0.08;
      g.rotation.z = p * 8 + i;
    });
    boat.position.y = quiet ? 0 : Math.sin(time * 1.8) * 0.082;
    boat.rotation.z = quiet ? 0 : Math.sin(time * 1.4) * 0.045;
    lamp.rotation.y = quiet ? 0 : time * 0.95;
    const light = active ? 1 : 0.001;
    lamp.scale.x = quiet ? light : lamp.scale.x + (light - lamp.scale.x) * 0.18;
  }
  return {
    root,
    backdrop,
    parts,
    vehicle,
    animate,
    dispose() {
      meshes.forEach((m) => m.dispose());
      box.dispose();
      lit.dispose();
      flat.dispose();
      shadowMaterial.dispose();
    },
  };
}

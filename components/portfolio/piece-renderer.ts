import * as T from "three";
import { acquireSceneBuffer, releaseSceneBuffer } from "./coast-view";
export type Piece =
  | "chest"
  | "axxus"
  | "obra"
  | "sigapp"
  | "rab2b"
  | "cintia"
  | "bow"
  | "signal"
  | "pinata"
  | "camera"
  | "cartridge"
  | "train";
const wood = 0x925334,
  dark = 0x53362b,
  oak = 0xd58c48,
  gold = 0xffbc37,
  cream = 0xffedbd,
  red = 0xe6542b,
  lake = 0x288c89,
  ink = 0x244753,
  sky = 0x86dcee,
  green = 0x75b339,
  leaf = 0x328355;
export function mountPiece(canvas: HTMLCanvasElement, kind: Piece) {
  const ctx = canvas.getContext("2d")!;
  const renderer = acquireSceneBuffer();
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const geometry = new T.BoxGeometry(),
    material = new T.MeshLambertMaterial();
  const cubes = new T.InstancedMesh(geometry, material, 512);
  cubes.frustumCulled = false;
  const sun = new T.DirectionalLight(0xffe5b2, 2.96);
  sun.position.set(-6, 10, 5);
  scene.add(cubes, sun, new T.HemisphereLight(0xfff9ea, 0x9cb9ab, 1.86));
  const temp = new T.Object3D(),
    color = new T.Color();
  let n = 0;
  function b(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    rz = 0,
    rx = 0,
  ) {
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    temp.rotation.set(rx, 0, rz);
    temp.updateMatrix();
    cubes.setMatrixAt(n, temp.matrix);
    cubes.setColorAt(n++, color.setHex(c));
  }
  const project = !!canvas.closest(".project-piece"),
    chest = kind === "chest";
  const action = canvas.closest<HTMLElement>("button,summary")!;
  const drawer =
    canvas.closest("details") ||
    document.getElementById(action.getAttribute("aria-controls") || "");
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  let p = 0,
    tilt = 0,
    aim = 0,
    hover = false,
    visible = false,
    frame = 0,
    last = 0;
  function tree(x: number, z: number, s = 1) {
    b(x, 0.7 * s, z, 0.36 * s, 1.4 * s, 0.36 * s, wood);
    for (let i = 0; i < 3; i++)
      b(
        x,
        (1.24 + i * 0.45) * s,
        z,
        (1.65 - i * 0.34) * s,
        0.66 * s,
        (1.54 - i * 0.32) * s,
        [leaf, green, 0x9ace46][i],
      );
  }
  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = last ? Math.min(0.06, (now - last) / 1000) : 0.016;
    last = now;
    const open =
      action.hasAttribute("data-departing") ||
      (drawer?.hasAttribute("open") && !drawer.hasAttribute("data-closing"));
    const goal = open ? 1 : hover && !quiet.matches ? 0.16 : 0;
    const step = quiet.matches ? 1 : dt / (open ? 0.68 : 0.48);
    p += Math.sign(goal - p) * Math.min(step, Math.abs(goal - p));
    tilt +=
      ((quiet.matches ? 0 : aim) - tilt) *
      (quiet.matches ? 1 : 1 - Math.exp(-dt * 10));
    const a = p * p * (3 - 2 * p),
      hop = Math.sin(Math.PI * a);
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(
      devicePixelRatio || 1,
      navigator.hardwareConcurrency >= 6 ? 1.6 : 1,
    );
    const W = Math.round(w * ratio),
      H = Math.round(h * ratio);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const half = Math.max(
      project ? 5.65 : chest ? 3.7 : 6,
      ((project ? 4.2 : chest ? 3.4 : 2.44) * w) / h,
    );
    camera.left = -half;
    camera.right = half;
    camera.top = (half * h) / w;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    const y = project ? 2.55 : chest ? 1.76 : 1.86;
    camera.position.set(
      (project ? 6 : chest ? 8 : 3) + tilt * 3,
      y + (project ? 8 : chest ? 7 : 4),
      22,
    );
    camera.lookAt(0, y, 0);
    n = 0;
    if (project || chest) {
      const extent = chest ? 3 : 5;
      for (let i = -extent; i <= extent; i++)
        for (let j = -3; j <= 3; j++) {
          if ((i / extent) ** 2 + (j / 3) ** 2 > 1.24) continue;
          const x = i * (chest ? 0.82 : 0.94),
            z = j * 0.91;
          b(x, -0.28, z, chest ? 0.83 : 0.95, 0.4, 0.92, wood);
          b(
            x,
            -0.04,
            z,
            chest ? 0.83 : 0.95,
            0.2,
            0.92,
            Math.abs(i + j) % 3 === 0 ? 0x94ce64 : 0xa2d96e,
          );
          if (j >= 2 && Math.abs(i) % 2 === 1) {
            b(x, 0.2, z, 0.08, 0.34, 0.09, leaf);
            b(x, 0.4, z, 0.22, 0.18, 0.2, i > 0 ? cream : gold);
          }
        }
      if (project) {
        tree(-4, 0, 0.94);
        tree(4, -1, 0.8);
        tree(3.6, 1, 0.57);
      }
    }
    if (chest) {
      b(0, 0.87, 0, 3.55, 1.52, 2.22, dark);
      for (let i = 0; i < 3; i++)
        b(0, 0.43 + i * 0.45, 0, 3.62, 0.39, 2.28, i % 2 ? wood : oak);
      for (const x of [-1.37, 1.37]) {
        b(x, 0.89, 0, 0.32, 1.59, 2.38, ink);
        for (const y of [0.39, 1.36]) b(x, y, 1.22, 0.15, 0.14, 0.08, gold);
      }
      b(0, 1.26, 1.22, 0.65, 0.76, 0.17, gold);
      b(0, 1.27, 1.33, 0.18, 0.34, 0.08, dark);
      const r = -a * 1.76;
      for (let i = 0; i < 3; i++) {
        const dy = 0.14 + i * 0.255,
          d = 2.35 - i * 0.39;
        for (const x of [0, -1.37, 1.37])
          b(
            x,
            1.67 + dy * Math.cos(r) - 1.14 * Math.sin(r),
            -1.14 + dy * Math.sin(r) + 1.14 * Math.cos(r),
            x ? 0.34 : 3.7,
            0.28,
            d + (x ? 0.09 : 0),
            x ? ink : i ? oak : wood,
            0,
            r,
          );
      }
      for (let i = 0; i < 9; i++)
        b(
          ((i % 3) - 1) * 0.72,
          1.61 + a * (0.35 + (i % 4) * 0.25) + hop * (i % 3),
          0.52 - Math.floor(i / 3) * 0.46,
          0.46,
          0.2,
          0.44,
          i % 3 ? gold : cream,
          hop * 0.32,
        );
    }
    if (kind === "axxus") {
      for (const [x, floors, z] of [
        [-2.24, 4, 0],
        [0, 7, -0.7],
        [2.21, 5, 0.1],
      ]) {
        const height = floors * 0.76;
        b(x, height / 2, z, 1.91, height, 2.18, cream);
        for (let i = 0; i < floors; i++) {
          b(x, 0.46 + i * 0.76, z, 2, 0.5, 2.23, ink);
          for (let k = -1; k <= 1; k++)
            b(
              x + k * 0.58,
              0.46 + i * 0.76,
              z + 1.13,
              0.47,
              0.36,
              0.08,
              a > (i + 2 * k + 3) / 13 ? gold : sky,
            );
          b(x, 0.78 + i * 0.76, z, 2.09, 0.12, 2.33, oak);
        }
        b(x, height + 0.19, z, 2.11, 0.31, 2.29, lake);
        b(x, height + 0.49, z, 0.86, 0.34, 1, cream);
      }
      b(0, 0.13, 2, 6.25, 0.15, 0.96, 0xd9ad74);
      b(-2.3 + a * 4.6, 0.43, 2, 1.16, 0.45, 0.61, red);
      b(-2.36 + a * 4.6, 0.79, 2, 0.71, 0.35, 0.58, ink);
    }
    if (kind === "obra") {
      b(-2.3, 2.9, 0, 0.52, 5.8, 0.58, gold);
      for (let i = 0; i < 7; i++)
        b(-2.3, 0.62 + i * 0.73, 0.31, 0.68, 0.13, 0.09, wood, 0.65);
      b(-0.45, 5.47, 0, 7.44, 0.43, 0.62, gold);
      b(-3.6, 5.12, 0, 1, 0.61, 1, ink);
      b(-1.62, 4.81, 0, 1.11, 1, 1.2, red);
      b(-1.62, 4.96, 0.63, 0.84, 0.46, 0.07, sky);
      b(1.28, 3.91 + a * 0.66, 0, 0.08, 2.81 - 1.32 * a, 0.1, ink);
      for (let i = 0; i < 3; i++)
        b(1.28, 1.73 + i * 0.29 + 1.32 * a, 0, 2.62, 0.27, 1.3, oak);
      for (const x of [0.52, 2.04])
        b(x, 2 + 1.32 * a, 0, 0.16, 0.93, 1.38, ink);
      for (let i = 0; i < 4; i++)
        b(-1 + i * 0.82, 0.44, 1.65, 0.72, 0.73, 0.75, i % 2 ? red : cream);
    }
    if (kind === "sigapp" || kind === "rab2b" || kind === "cintia") {
      const phone = kind === "sigapp",
        bot = kind === "cintia";
      const width = phone ? 3.1 : 5.65;
      b(0, 0.38, 0, 4.8, 0.62, 2.55, wood);
      b(0, 0.76, 0, 5, 0.21, 2.7, oak);
      b(0, 1.25, 0, 1.24, 1, 0.88, ink);
      b(0, 3.32, 0, width, phone ? 5.1 : 3.66, 1, bot ? cream : ink);
      b(0, 3.34, 0.54, width - 0.44, phone ? 4.18 : 3, 0.16, bot ? ink : cream);
      if (bot) {
        for (const side of [-1, 1]) {
          b(side * 3, 3.4, 0, 0.51, 1.54, 0.84, red);
          b(side * 1, 3.62, 0.68, 0.46, 0.61 - hop * 0.49, 0.12, sky);
        }
        b(0, 2.77, 0.7, 1.12, 0.22, 0.1, gold);
        for (const side of [-1, 1])
          b(side * 0.66, 2.77 + 0.23 * a, 0.71, 0.22, 0.22, 0.12, gold);
        b(0, 5.58, 0, 0.12, 0.98, 0.14, ink);
        b(0, 6.13, 0, 0.49, 0.49, 0.51, a > 0.4 ? gold : red);
      } else if (phone) {
        for (let i = 0; i < 4; i++) {
          b(0, 4.7 - i * 0.88, 0.66, 1.99, 0.52, 0.08, i < 4 * a ? leaf : lake);
          b(-0.6, 4.7 - i * 0.88, 0.73, 0.24, 0.24, 0.1, cream);
        }
        b(2.6, 1.46 + a * 2.48, 0.36, 1.35, 1.87, 0.27, red);
        b(2.6, 1.89 + a * 2.48, 0.52, 0.92, 0.56, 0.08, gold);
      } else {
        b(0, 4.48, 0.7, 4.84, 0.42, 0.16, lake);
        for (let i = 0; i < 6; i++)
          b(
            ((i % 3) - 1) * 1.57,
            3.54 - Math.floor(i / 3) * 1.09,
            0.76 + hop * 0.65,
            1.36,
            0.88,
            0.22,
            [red, gold, leaf, lake, oak, ink][(i + Math.floor(a * 3)) % 6],
          );
      }
    }

    if (kind === "signal") {
      for (const x of [-3.8, 3.8]) {
        b(x, 0.38, 0, 2, 0.63, 1.54, ink);
        b(x, 0.84, 0, 1.72, 0.32, 1.35, oak);
        b(x, 1.9, 0, 0.32, 2, 0.32, ink);
        b(x, 3, 0, 0.8, 0.76, 0.8, x < 0 || a > 0.74 ? gold : red);
        b(x, 0.46, 0.8, 0.74, 0.21, 0.1, sky);
      }
      for (let i = 0; i < 5; i++)
        for (let j = -1; j <= 1; j++)
          b(
            -2.1 + i * 1.04 - Math.abs(j) * 0.32,
            2.41 + j * 0.63,
            0,
            0.42,
            0.64,
            0.44,
            a * 5 > i ? gold : lake,
          );
    }
    if (kind === "bow") {
      b(3.6, 1, 0, 0.42, 2, 0.44, wood);
      for (let i = 0; i < 3; i++)
        b(
          3.6,
          2.31,
          i * 0.22,
          3.13 - i * 0.91,
          3.13 - i * 0.91,
          0.31,
          i === 1 ? cream : red,
          hop * 0.12,
        );
      for (let i = -3; i <= 3; i++)
        b(-3.66 - i * i * 0.12, 2 + i * 0.58, 0, 0.51, 0.69, 0.51, wood);
      const x = -4.64 + a * 7.33 - hop * 0.42;
      b(x, 2, 0.87, 2.98, 0.19, 0.26, ink);
      b(x + 1.51, 2, 0.88, 0.55, 0.55, 0.56, gold, 0.78);
      b(x - 1.38, 2, 0.88, 0.5, 0.67, 0.29, red);
    }
    if (kind === "train") {
      b(0, 0.28, 0, 11, 0.24, 0.78, wood);
      for (let i = -5; i <= 5; i++) b(i, 0.16, 0, 0.39, 0.25, 1.56, dark);
      const x = -3 + a * 6;
      b(x, 1.78, 0, 4.23, 2, 1.65, red);
      b(x, 2.88, 0, 4.53, 0.33, 1.88, ink);
      for (let i = -1; i <= 1; i++)
        b(x + i * 1.29, 2.13, 0.88, 0.88, 0.88, 0.14, cream);
      for (const i of [-1, 1])
        b(x + i * 1.35, 0.72, 0.68, 0.72, 0.72, 0.57, ink, a * 6.28);
    }
    if (kind === "pinata") {
      const r = -0.7 + 1.91 * Math.sin(a * Math.PI);
      for (let i = 0; i < 8; i++)
        b(
          -3 + i * 0.47 * Math.sin(r),
          0.55 + i * 0.47 * Math.cos(r),
          0.7,
          i < 3 ? 0.35 : 0.61,
          0.61,
          0.48,
          i < 3 ? dark : oak,
          -r,
        );
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i++)
          b(
            2 + side * (0.72 + a * 0.55),
            1.26 + i * 0.51,
            0,
            1.49,
            0.52,
            1.2,
            [gold, lake, red, green][i],
            side * a * 0.24,
          );
        b(2 + side * (0.93 + a * 0.55), 0.67, 0, 0.52, 1, 0.67, ink);
      }
      b(3.36 + a * 0.55, 3.35, 0, 1.25, 1.39, 1.15, red);
      b(3.59 + a * 0.55, 3.5, 0.64, 0.29, 0.29, 0.16, ink);
      for (let i = 0; i < 7; i++)
        b(
          2 + hop * (i - 3),
          1.32 + hop * Math.sin(i * 3.8) * 1.33,
          0.83,
          0.32 * hop,
          0.33 * hop,
          0.33 * hop,
          i % 2 ? gold : lake,
          a * 6,
        );
    }
    if (kind === "camera") {
      b(0, 1.8, 0, 5.52, 2.82, 1.75, ink);
      b(0, 2.83, 0, 5.61, 0.63, 1.87, lake);
      b(-1.66, 3.35 - hop * 0.24, 0, 0.84, 0.48, 0.81, red);
      for (let i = 0; i < 3; i++)
        b(
          0,
          1.86,
          1 + i * 0.29 + a * 0.34,
          2.45 - i * 0.61,
          2.45 - i * 0.61,
          0.68,
          [cream, ink, sky][i],
        );
      b(1.8, 2.69, 1, 0.81, 0.56, 0.35, gold);
      for (let i = 0; i < 4; i++)
        b(
          3.2 + hop * (i % 2),
          3.08 + (i - 2) * 0.55,
          1,
          0.75 * hop,
          0.31 * hop,
          0.31,
          cream,
          i * 0.61,
        );
    }
    if (kind === "cartridge") {
      b(0, 0.68, 0, 6.24, 1.23, 2.23, ink);
      b(0, 1.3, 0, 4.61, 0.22, 1.62, dark);
      b(0, 3.07 - a * 1.17, 0, 3.63, 2.74, 0.86, lake);
      b(0, 3.24 - a * 1.17, 0.47, 2.64, 1.38, 0.14, cream);
      for (let i = -2; i <= 2; i++)
        b(i * 0.52, 1.89 - a * 1.17, 0.46, 0.34, 0.55, 0.13, gold);
      b(2, 0.64, 1.15, 0.81, 0.39, 0.12, a > 0.8 ? green : red);
    }
    cubes.count = n;
    cubes.instanceMatrix.needsUpdate = true;
    cubes.instanceColor!.needsUpdate = true;
    renderer.shadowMap.enabled = false;
    if (renderer.domElement.width !== W || renderer.domElement.height !== H)
      renderer.setSize(W, H, false);
    renderer.render(scene, camera);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(renderer.domElement, 0, 0);
    if (p !== goal || Math.abs(tilt - (quiet.matches ? 0 : aim)) > 0.002)
      request();
  }
  function request() {
    if (visible && !frame && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  const events = new AbortController(),
    opts = { signal: events.signal };
  action.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      hover = true;
      const r = action.getBoundingClientRect();
      aim = ((e.clientX - r.left) / r.width) * 2 - 1;
      request();
    },
    opts,
  );
  action.addEventListener(
    "pointerleave",
    () => {
      aim = 0;
      hover = false;
      request();
    },
    opts,
  );
  document.addEventListener("visibilitychange", request, opts);
  quiet.addEventListener("change", request, opts);
  const state = new MutationObserver(request);
  state.observe(action, {
    attributes: true,
    attributeFilter: ["data-departing"],
  });
  if (drawer)
    state.observe(drawer, {
      attributes: true,
      attributeFilter: ["open", "data-closing"],
    });
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  });
  io.observe(canvas);
  const resize = new ResizeObserver(request);
  resize.observe(canvas);
  return () => {
    events.abort();
    io.disconnect();
    state.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    geometry.dispose();
    material.dispose();
    cubes.dispose();
    releaseSceneBuffer();
  };
}

import * as T from "three";
import { acquireSceneBuffer, releaseSceneBuffer } from "./coast-view";
import { landmarkBlocks } from "./landmark-model";

export function railway(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const renderer = acquireSceneBuffer();
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 150);
  const sun = new T.DirectionalLight(0xffe5b2, 2.96);
  sun.position.set(-6, 10, 5);
  scene.add(sun, new T.HemisphereLight(0xfff9ea, 0x9cb9ab, 1.86));
  const geometry = new T.BoxGeometry(),
    mat = new T.MeshLambertMaterial(),
    flat = new T.MeshBasicMaterial();
  const meshes: T.InstancedMesh[] = [];
  const temp = new T.Object3D(),
    paint = new T.Color();
  const landscape = new T.Group(),
    hills = new T.Group(),
    clouds = new T.Group(),
    train = new T.Group();
  scene.add(landscape, hills, clouds, train);
  const ink = 0x244753,
    cream = 0xffefc4,
    red = 0xdc4522,
    gold = 0xffbe38,
    wood = 0x965332;
  function batch(group: T.Group, capacity: number, unlit = false) {
    const mesh = new T.InstancedMesh(geometry, unlit ? flat : mat, capacity);
    mesh.count = 0;
    group.add(mesh);
    meshes.push(mesh);
    return (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      color: string | number,
    ) => {
      temp.position.set(x, y, z);
      temp.scale.set(w, h, d);
      temp.updateMatrix();
      mesh.setMatrixAt(mesh.count, temp.matrix);
      mesh.setColorAt(mesh.count++, paint.set(color));
    };
  }
  const b = batch(landscape, 4600),
    ground = batch(landscape, 3600, true),
    ridge = batch(hills, 600, true),
    cloud = batch(clouds, 120, true);
  const noise = (i: number) =>
    0.5 + 0.5 * Math.sin(i * 37.47 + Math.sin(i) * 51);
  for (let i = -54; i <= 54; i++) {
    const x = i * 1.25;
    for (let layer = 0; layer < 2; layer++) {
      const height =
        1.3 +
        layer * 0.72 +
        (0.66 + 0.4 * layer) * Math.sin(i * 0.35 + layer * 3) +
        noise(i) * 0.58;
      ridge(
        x,
        height / 2 - 1,
        -9 - layer * 4,
        1.26,
        height + 2,
        1.5,
        layer ? 0x98cfc4 : 0x62ad91,
      );
    }
    if (i % 8 === 0)
      for (let j = -2; j <= 2; j++) {
        const height = [0.28, 0.68, 1, 0.53, 0.23][j + 2];
        cloud(
          x + j * 0.76,
          3.3 + noise(i) + height * 0.5,
          -12,
          0.78,
          height,
          0.6,
          0xfffef3,
        );
      }
  }
  function tree(x: number, z: number, s: number, pine: boolean) {
    b(x, s, z, 0.38 * s, 2 * s, 0.38 * s, wood);
    for (let i = 0; i < 4; i++) {
      const w = (pine ? 2.1 - i * 0.46 : 2.75 - i * 0.49) * s;
      b(
        x + (pine ? 0 : Math.sin(i) * 0.28),
        s * (1.54 + i * 0.49),
        z,
        w,
        0.79 * s,
        w * 0.9,
        (pine
          ? [0x236552, 0x307e60, 0x51a263, 0x83bf62]
          : [0x36763b, 0x579534, 0x78b43c, 0xa4d64e])[i],
      );
    }
    ground(x + 0.47 * s, 0.046, z + 0.2, 2 * s, 0.03, 1.25 * s, 0x60994b);
  }
  for (let x = -30; x <= 82; x++) {
    const river = Math.abs(x - 13) < 4 || Math.abs(x - 39) < 4;
    const local = Math.abs(x - 26 * Math.round(x / 26));
    for (let z = -9; z <= 10; z++) {
      const path = z === 2 || (local < 2 && z < 2 && z >= -2);
      const water = river && z < 9;
      const c = water
        ? noise(x * 11 + z) > 0.6
          ? 0x4dc7c6
          : 0x58d5d0
        : z >= 8 + Math.round(noise(x) * 2)
          ? 0xd5ecd1
          : path
            ? 0xeec684
            : [0x94ce64, 0xa2d96e, 0x9ed168][
                Math.floor(noise(x * 7 + z) * 2.99)
              ];
      ground(x, water ? -0.35 : -0.22, z, 1.008, 0.45, 1.01, c);
      if (water && noise(x + z) > 0.57)
        ground(x, -0.11, z, 0.66, 0.02, 0.1, 0xd6fbef);
      if (!river && z >= 6 && z <= 8 && noise(x * 4 + z) > 0.62) {
        b(x, 0.21, z, 0.08, 0.4, 0.09, 0x52843c);
        b(x, 0.46, z, 0.24, 0.2, 0.21, noise(x) > 0.5 ? gold : cream);
      }
    }
    if (!river && x % 2 === 0) tree(x, -6, 0.68 + noise(x) * 0.7, x > 10);
    if (!river && local >= 6 && x % 3 === 0)
      tree(x, -0.6, 1.03 + noise(x) * 0.47, x > 12 && x < 40);
    for (const offset of [-0.25, 0.25])
      b(x + offset, 0.14, 4, 0.32, 0.18, 1.75, wood);
    if (river) {
      b(x, -0.06, 4, 1.01, 0.28, 2.1, wood);
      if (x % 2 === 0) b(x, 0.31, 3, 0.2, 0.95, 0.2, ink);
    }
  }
  for (const z of [3.45, 4.55]) b(26, 0.27, z, 112, 0.15, 0.12, ink);
  (["campus", "studio", "district"] as const).forEach((id, index) => {
    const x = index * 26;
    for (const item of landmarkBlocks(id)) {
      if (item.y <= 0.1) continue;
      b(
        x + item.x * 1.88,
        item.y * 1.88,
        -1.4 + item.z * 1.88,
        item.w * 1.88,
        item.h * 1.88,
        item.d * 1.88,
        item.color,
      );
    }
    for (const side of [-1, 1]) {
      b(x + side * 4.4, 1.36, 1.98, 0.16, 2.7, 0.16, ink);
      b(x + side * 4.4, 2.74, 1.98, 0.47, 0.6, 0.47, gold);
      b(x + side * 4.4, 3.1, 1.98, 0.63, 0.18, 0.63, ink);
    }
  });
  const car = batch(train, 120);
  for (const x of [-3.24, 0, 3.24]) {
    car(x, 0.9, 0, 3.1, 0.7, 1.34, red);
    car(x, 1.52, 0, 3.07, 0.82, 1.29, cream);
    car(x, 2.02, 0, 3.2, 0.22, 1.48, ink);
    for (const dx of [-1, 0, 1]) {
      car(x + dx, 1.56, 0.66, 0.75, 0.56, 0.06, ink);
      car(x + dx - 0.07, 1.64, 0.7, 0.56, 0.32, 0.04, 0x72c9d5);
    }
    for (const dx of [-1, 1]) {
      car(x + dx, 0.53, 0.5, 0.49, 0.44, 0.33, ink);
      car(x + dx, 0.53, 0.69, 0.22, 0.21, 0.06, gold);
    }
    car(x, 0.99, 0.69, 3.08, 0.1, 0.04, gold);
  }
  car(4.66, 1, 0.02, 0.43, 0.51, 1.25, red);
  car(4.91, 1, 0.04, 0.12, 0.3, 0.45, cream);
  car(3.7, 2.29, 0, 0.8, 0.38, 0.65, ink);
  const mist = Array.from({ length: 4 }, () => {
    const g = new T.Group();
    train.add(g);
    batch(g, 1, true)(0, 0, 0, 0.34, 0.31, 0.37, 0xfffef3);
    return g;
  });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let position = 0,
    speed = 0,
    goal = 0,
    last = 0,
    frame = 0,
    visible = false,
    paused = false,
    time = 0,
    zoom = 1,
    focus = 1,
    offset = 0;
  function request() {
    if (visible && !frame && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    const moving = !paused && !reduced.matches;
    const dt = last ? Math.min(0.067, (now - last) / 1000) : 0.016;
    if (moving && last && dt < 0.03) {
      request();
      return;
    }
    last = now;
    if (moving) {
      time += dt;
      const gap = position - goal,
        k = 4.65,
        decay = Math.exp(-dt * k),
        v = speed + k * gap;
      position = goal + (gap + v * dt) * decay;
      speed = (speed - k * v * dt) * decay;
      zoom += (focus - zoom) * (1 - Math.exp(-dt * 6));
    } else {
      position = goal;
      speed = 0;
      zoom = focus;
    }
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(
      devicePixelRatio || 1,
      navigator.hardwareConcurrency >= 6 ? 1.4 : 1,
      Math.sqrt(820000 / (w * h)),
    );
    const W = Math.round(w * dpr),
      H = Math.round(h * dpr);
    const half = Math.min(26, Math.max(9.8, (6.15 * w) / h)) / zoom;
    camera.left = -half;
    camera.right = half;
    camera.top = (half * h) / w;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    const center = position + offset;
    camera.position.set(center, 11, 30);
    camera.lookAt(center, 2.62, 0);
    hills.position.x = position * 0.32;
    clouds.position.x = position * 0.55 + Math.sin(time * 0.28) * 1.55;
    train.position.set(
      position - 2 + Math.tanh(speed / 20) * 1.8,
      Math.sin(time * 4) * 0.014,
      4,
    );
    mist.forEach((g, i) => {
      const t = (time * 0.52 + i * 0.25) % 1;
      g.position.set(3.7 - t * 1.8, 2.45 + 1.31 * t, 0);
      g.scale.setScalar(Math.sin(t * Math.PI) * 1.4);
    });
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    renderer.shadowMap.enabled = false;
    if (renderer.domElement.width !== W || renderer.domElement.height !== H)
      renderer.setSize(W, H, false);
    renderer.render(scene, camera);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(renderer.domElement, 0, 0);
    const at = Math.abs(position - goal) < 0.07 ? String(goal / 26) : "travel";
    if (canvas.dataset.station !== at) canvas.dataset.station = at;
    if (moving) request();
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    request();
  });
  const ro = new ResizeObserver(request);
  io.observe(canvas);
  ro.observe(canvas);
  document.addEventListener("visibilitychange", request);
  reduced.addEventListener("change", request);
  return {
    update(index: number, stop: boolean, close: boolean) {
      goal = index * 26;
      paused = stop;
      focus = close ? 1.24 : 1;
      request();
    },
    pan(value: number) {
      offset = value;
      request();
    },
    dispose() {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", request);
      reduced.removeEventListener("change", request);
      meshes.forEach((mesh) => mesh.dispose());
      geometry.dispose();
      mat.dispose();
      flat.dispose();
      releaseSceneBuffer();
    },
  };
}

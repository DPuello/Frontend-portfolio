import {
  HemisphereLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  Fog,
  Group,
  InstancedMesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  OrthographicCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";

import { createWorld, type WorldBlock } from "./world-terrain";

export type MapCamera = { x: number; y: number };

export function mountMapWorld(
  canvas: HTMLCanvasElement,
  input: MapCamera,
  getPins: () => (HTMLButtonElement | null)[],
  onReady: () => void,
  onLoss: () => void,
) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !matchMedia("(pointer: coarse)").matches,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: true,
  });
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  scene.fog = new Fog("#bceaff", 52, 98);
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 140);
  const overview = new Vector3(0, 5.4, -2);
  const target = overview.clone(),
    destination = overview.clone(),
    velocity = new Vector3();
  let zoomVelocity = 0,
    targetZoom = 1;
  // Exact critically damped spring. Keep velocity when a flight changes direction.
  function glide(dt: number) {
    const k = 5.7,
      decay = Math.exp(-k * dt);
    for (const axis of ["x", "y", "z"] as const) {
      const gap = target[axis] - destination[axis];
      const speed = velocity[axis] + k * gap;
      target[axis] = destination[axis] + (gap + speed * dt) * decay;
      velocity[axis] = (velocity[axis] - speed * k * dt) * decay;
    }
    const gap = camera.zoom - targetZoom,
      speed = zoomVelocity + k * gap;
    camera.zoom = targetZoom + (gap + speed * dt) * decay;
    zoomVelocity = (zoomVelocity - speed * k * dt) * decay;
  }
  const projected = new Vector3(),
    goal = new Vector3();
  scene.add(new HemisphereLight("#fff9ea", "#9cb9ab", 1.86));
  const sun = new DirectionalLight("#ffe5b2", 2.96);
  sun.position.set(-28, 32, 16);
  const rim = new DirectionalLight("#c5e8ff", 0.68);
  rim.position.set(12, 12, -20);
  scene.add(sun, rim);

  const geometry = new BoxGeometry();
  const solidMaterial = new MeshLambertMaterial();
  const waterMaterial = new MeshLambertMaterial();
  const routeMaterial = new MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    color: "#fff3d0",
  });
  const sparkMaterial = new MeshBasicMaterial({ color: "#ffdfb5" });
  const dummy = new Object3D();
  const paint = new Color();
  const world = createWorld();

  function batch(
    cells: WorldBlock[],
    material: MeshBasicMaterial | MeshLambertMaterial,
  ) {
    const mesh = new InstancedMesh(geometry, material, cells.length);
    cells.forEach(({ x, y, z, w, h, d, color }, index) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, paint.set(color));
    });
    scene.add(mesh);
    return mesh;
  }

  const terrain = batch(world.solid, solidMaterial);
  const stream = batch(world.water, waterMaterial);
  const clouds = batch(world.clouds, solidMaterial);
  const route = batch(world.path, routeMaterial);
  const sparks = batch(world.sparks, sparkMaterial);
  const beacon = new Group();
  scene.add(beacon);
  const beaconMaterial = new MeshBasicMaterial({ color: "#ffe1a4" });
  const beaconBricks = batch(
    [
      { x: 0, y: 0, z: 0, w: 0.33, h: 0.33, d: 0.33, color: "#ffefaf" },
      {
        x: 0.47,
        y: 0.12,
        z: 0.13,
        w: 0.14,
        h: 0.14,
        d: 0.14,
        color: "#fff8dc",
      },
      {
        x: -0.33,
        y: 0.47,
        z: 0.2,
        w: 0.17,
        h: 0.17,
        d: 0.17,
        color: "#ffd395",
      },
    ],
    beaconMaterial,
  );
  beacon.add(beaconBricks);

  let visible = false;
  let running = false;
  let disposed = false;
  let ready = false;
  let frame = 0;
  let last = 0;
  let time = 0;
  let x = 0;
  let y = 0;
  let selected = -1;
  let routeTarget = 1;
  let frameLimit = 30;
  let quality = 1.25;
  let frameSamples = 0;
  let frameTotal = 0;

  function paintFrame(now: number) {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    if (running) schedule();
    const delta = last ? now - last : 32;
    if (running && last && delta < 1000 / frameLimit - 2) return;
    last = now;
    if (running) {
      frameSamples++;
      frameTotal += Math.min(delta, 100);
      if (frameSamples >= 55) {
        if (frameTotal / frameSamples > 48 && quality > 0.8) {
          quality = 0.8;
          frameLimit = 24;
          resize();
        }
        frameSamples = 0;
        frameTotal = 0;
      }
      time += Math.min(delta, 50) / 1000;
    }
    const dt = Math.min(delta, 65) / 1000;
    if (running) glide(dt);
    else {
      target.copy(destination);
      velocity.setScalar(0);
      camera.zoom = targetZoom;
      zoomVelocity = 0;
    }
    camera.updateProjectionMatrix();
    const ease = running ? 1 - Math.exp(-dt * 6) : 1;
    x += (input.x - x) * ease;
    y += (input.y - y) * ease;
    const yaw = 0.12 + x * 0.42 + Math.sin(time * 0.26) * 0.06;
    camera.position.set(
      target.x + Math.sin(yaw) * 46,
      target.y + 21 + y * 6 + Math.sin(time * 0.45) * 0.42,
      target.z + Math.cos(yaw) * 46,
    );
    camera.lookAt(target);
    camera.updateMatrixWorld();
    clouds.position.x = Math.sin(time * 0.26) * 3.3;
    sparks.position.z = Math.sin(time * 1.5) * 0.38;
    sparks.position.y = Math.sin(time * 1.1) * 0.15;
    waterMaterial.color.setRGB(0.87 + Math.sin(time * 1.55) * 0.1, 0.96, 1);
    routeMaterial.color.setRGB(1, 0.86 + Math.sin(time * 3.3) * 0.1, 0.71);
    const anchor = world.anchors[Math.max(0, selected)];
    beacon.visible = selected >= 0;
    routeMaterial.opacity +=
      (routeTarget - routeMaterial.opacity) * (running ? 0.18 : 1);
    route.visible = routeMaterial.opacity > 0.01;
    beacon.position.lerp(
      goal.set(anchor.x, anchor.y + 1 + Math.sin(time * 2.2) * 0.22, anchor.z),
      running && ready ? 0.16 : 1,
    );
    beacon.rotation.set(0.25, time * 0.8, 0.15);
    renderer.render(scene, camera);

    const pins = getPins();
    world.anchors.forEach((point, index) => {
      const pin = pins[index];
      if (!pin) return;
      projected.set(point.x, point.y, point.z).project(camera);
      const outside =
        Math.abs(projected.x) > 0.92 || Math.abs(projected.y) > 0.88;
      if (pin.hidden !== outside) pin.hidden = outside;
      pin.style.setProperty(
        "--pin-x",
        `${Math.max(8, Math.min(92, (projected.x + 1) * 50)).toFixed(2)}%`,
      );
      pin.style.setProperty(
        "--pin-y",
        `${Math.max(11, Math.min(86, (1 - projected.y) * 50)).toFixed(2)}%`,
      );
    });
    if (!ready) {
      ready = true;
      onReady();
    }
  }

  function schedule() {
    if (!frame && !disposed && visible && !document.hidden)
      frame = requestAnimationFrame(paintFrame);
  }

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width / height;
    const halfHeight = Math.max(8.8, 19.7 / aspect);
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        quality,
        Math.sqrt(560000 / (width * height)),
      ),
    );
    renderer.setSize(width, height, false);
    schedule();
  }

  const observer =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          last = 0;
          schedule();
        })
      : null;
  const sizeObserver =
    typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  const stopLost = (event: Event) => {
    event.preventDefault();
    onLoss();
  };
  observer?.observe(canvas);
  sizeObserver?.observe(canvas);
  if (!observer) visible = true;
  document.addEventListener("visibilitychange", schedule);
  window.addEventListener("resize", resize);
  canvas.addEventListener("webglcontextlost", stopLost);
  resize();

  return {
    update(animate: boolean, stop: number, showRoute: boolean) {
      if (running !== animate) last = 0;
      running = animate;
      selected = stop;
      const place = world.anchors[stop];
      if (place) destination.set(place.x, place.y - 2.3, place.z);
      else destination.copy(overview);
      targetZoom = place ? 2.02 : 1;
      routeTarget = showRoute ? 1 : 0;
      schedule();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      sizeObserver?.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", stopLost);
      [terrain, stream, clouds, route, sparks, beaconBricks].forEach((mesh) =>
        mesh.dispose(),
      );
      [
        solidMaterial,
        waterMaterial,
        routeMaterial,
        sparkMaterial,
        beaconMaterial,
      ].forEach((item) => item.dispose());
      geometry.dispose();
      renderer.dispose();
    },
  };
}

import {
  HemisphereLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  InstancedMesh,
  MeshLambertMaterial,
  Object3D,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
  SRGBColorSpace,
} from "three";
import { landmarkBlocks, type Landmark } from "./landmark-model";

export function mountLandmark(
  canvas: HTMLCanvasElement,
  chapter: Landmark,
  onLoss: () => void,
) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !matchMedia("(pointer: coarse)").matches,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: true,
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new OrthographicCamera();
  camera.position.set(0, 6.1, 11);
  camera.lookAt(0, 0.62, 0);
  const stage = new Group();
  scene.add(stage, new HemisphereLight(0xfff9ea, 0x9cb9ab, 1.86));
  const sun = new DirectionalLight(0xffe5b2, 2.96);
  sun.position.set(-5, 9, 5);
  const rim = new DirectionalLight(0xb5d6ff, 0.9);
  rim.position.set(4, 2, -5);
  scene.add(sun, rim);
  const geometry = new BoxGeometry();
  const material = new MeshLambertMaterial();
  const dummy = new Object3D();
  const paint = new Color();
  let model: InstancedMesh | undefined;
  let azimuth = -0.57;
  let pitch = 0;
  let zoom = 1;
  let frame = 0;
  let dirty = true;
  let moving = false;
  let onScreen = true;
  let stopped = false;
  let last = 0;

  function render(now: number) {
    frame = 0;
    if (stopped || document.hidden || !onScreen) return;
    if (moving && now - last >= 32) {
      azimuth += Math.min(now - last, 70) * 0.00011;
      dirty = true;
      last = now;
    }
    if (dirty) {
      stage.rotation.set(pitch, azimuth, 0);
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      dirty = false;
    }
    if (moving) frame = requestAnimationFrame(render);
  }

  function schedule() {
    if (!frame && !stopped && !document.hidden && onScreen)
      frame = requestAnimationFrame(render);
  }

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width / height;
    const half = Math.max(3.55, 4.3 / aspect);
    camera.left = -half * aspect;
    camera.right = half * aspect;
    camera.top = half;
    camera.bottom = -half;
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        1.4,
        Math.sqrt(520000 / (width * height)),
      ),
    );
    renderer.setSize(width, height, false);
    dirty = true;
    schedule();
  }

  function setChapter(next: Landmark) {
    if (model) {
      stage.remove(model);
      model.dispose();
    }
    const blocks = landmarkBlocks(next);
    model = new InstancedMesh(geometry, material, blocks.length);
    blocks.forEach(({ x, y, z, w, h, d, color }, index) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      model?.setMatrixAt(index, dummy.matrix);
      model?.setColorAt(index, paint.set(color));
    });
    stage.add(model);
    dirty = true;
    schedule();
  }

  function stopOnLoss(event: Event) {
    event.preventDefault();
    stopped = true;
    cancelAnimationFrame(frame);
    onLoss();
  }

  const observer =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting;
          if (onScreen) schedule();
        })
      : undefined;
  const sizes =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(resize)
      : undefined;
  observer?.observe(canvas);
  sizes?.observe(canvas);
  document.addEventListener("visibilitychange", schedule);
  canvas.addEventListener("webglcontextlost", stopOnLoss);
  window.addEventListener("resize", resize);
  resize();
  setChapter(chapter);

  return {
    setChapter,
    motion(next: boolean) {
      moving = next;
      last = performance.now();
      schedule();
    },
    rotate(x: number, y = 0) {
      azimuth += x;
      pitch = Math.max(-0.25, Math.min(0.35, pitch + y));
      dirty = true;
      schedule();
    },
    zoom(increase: boolean) {
      zoom = Math.max(0.74, Math.min(1.42, zoom + (increase ? 0.16 : -0.16)));
      dirty = true;
      schedule();
    },
    reset() {
      azimuth = -0.57;
      pitch = 0;
      zoom = 1;
      dirty = true;
      schedule();
    },
    dispose() {
      stopped = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      sizes?.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", stopOnLoss);
      model?.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}

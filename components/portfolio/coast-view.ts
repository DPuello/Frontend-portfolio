import * as T from "three";
import { buildCoast, type Region } from "./coastal-model";

// Secondary landscapes share one drawing buffer. Only visible scenes copy a frame.
let shared: T.WebGLRenderer | undefined;
let clients = 0;
function makeRenderer() {
  return new T.WebGLRenderer({
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
}
export function acquireSceneBuffer() {
  const renderer = (shared ??= makeRenderer());
  clients++;
  return renderer;
}
export function releaseSceneBuffer() {
  if (--clients === 0) {
    shared?.dispose();
    shared = undefined;
  }
}
export function mountCoast(el: HTMLDivElement, region: Region) {
  const main = region === "village";
  const renderer = main ? makeRenderer() : acquireSceneBuffer();
  const canvas = main ? renderer.domElement : document.createElement("canvas");
  const ctx = main ? null : canvas.getContext("2d");
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-15, 15, 6, -6, 0.1, 110);
  const model = buildCoast(region);
  scene.add(
    model.root,
    model.backdrop,
    new T.HemisphereLight(0xfff9ea, 0x9cb9ab, 1.86),
  );
  const sun = new T.DirectionalLight(0xffe5b2, 2.96);
  sun.position.set(-13, 17, 9);
  scene.add(sun);
  const memory =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const capable = memory > 4 && navigator.hardwareConcurrency >= 6;
  let shadow = capable;
  Object.assign(sun.shadow.camera, {
    left: -19,
    right: 19,
    top: 14,
    bottom: -14,
    near: 0.1,
    far: 65,
  });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.035;
  renderer.shadowMap.type = T.PCFShadowMap;
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  const nav = main
    ? el.closest(".hero")?.querySelector(".world-destinations")
    : null;
  const ray = new T.Raycaster(),
    pointer = new T.Vector2();
  const objects = main ? model.parts.map((p) => p.object) : [model.vehicle];
  const states = model.parts.map(() => 0);
  let hover = "",
    focus = "",
    inside = false,
    visible = false,
    lost = false;
  let frame = 0,
    last = 0,
    clock = 0,
    wind = 0,
    scroll = 0,
    slow = 0,
    dpr = Math.min(devicePixelRatio, capable ? 1.5 : 1);
  let width = 0,
    height = 0;
  const events = new AbortController(),
    opts = { signal: events.signal };
  function request() {
    if (!frame && visible && !document.hidden && !lost)
      frame = requestAnimationFrame(draw);
  }
  function resize() {
    const w = el.clientWidth,
      h = el.clientHeight;
    if (!w || !h) return;
    width = Math.round(w * dpr);
    height = Math.round(h * dpr);
    const half = Math.max(main ? 14.4 : 13, ((main ? 5.8 : 5.15) * w) / h);
    const landmark =
      region === "contact" ? 7 : region === "experience" ? 5 : -4.8;
    el.parentElement?.style.setProperty(
      "--anchor",
      50 + (landmark * 50) / half + "%",
    );
    camera.left = -half;
    camera.right = half;
    camera.top = (half * h) / w;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    request();
  }
  const vehicleCenter = new T.Vector3();
  function pick() {
    if (!main) {
      // Fill the gaps between individual blocks and allow a 44px touch target.
      const centerY =
        region === "about" ? -1.45 : region === "contact" ? 1.18 : 0.96;
      vehicleCenter
        .set(0, centerY, 0)
        .applyMatrix4(model.vehicle.matrixWorld)
        .project(camera);
      const halfWidth =
        region === "experience" ? 2.75 : region === "contact" ? 1.5 : 1.1;
      const halfHeight = region === "contact" ? 1.3 : 1;
      if (
        Math.abs(pointer.x - vehicleCenter.x) <=
          Math.max(halfWidth / camera.right, (44 * dpr) / width) &&
        Math.abs(pointer.y - vehicleCenter.y) <=
          Math.max(halfHeight / camera.top, (44 * dpr) / height)
      )
        return "vehicle";
    }
    ray.setFromCamera(pointer, camera);
    let object: T.Object3D | undefined = ray.intersectObjects(objects, true)[0]
      ?.object;
    while (object && !object.userData.destination)
      object = object.parent ?? undefined;
    return object?.userData.destination || "";
  }
  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden || lost || !width) {
      last = 0;
      return;
    }
    const period = capable && main ? 1000 / 48 : 1000 / 30;
    if (last && now - last < period - 1 && !quiet.matches) {
      request();
      return;
    }
    const dt = last ? Math.min(0.08, (now - last) / 1000) : 0.016;
    if (last && dt > 0.055) slow += dt;
    else slow = Math.max(0, slow - dt * 0.4);
    if (slow > 1.8 && (shadow || dpr > 1)) {
      shadow = false;
      dpr = 1;
      resize();
      slow = 0;
    }
    last = now;
    if (!quiet.matches) clock += dt;
    const ease = quiet.matches ? 1 : 1 - Math.exp(-dt * 7);
    wind += ((inside && !quiet.matches ? pointer.x : 0) - wind) * ease;
    const parallax = quiet.matches ? 0 : scroll * 0.12;
    camera.position.set(0, 10.3 + parallax, 24);
    camera.lookAt(0, 1.45, 0);
    camera.updateMatrixWorld();
    model.root.position.x = wind * 0.06;
    const activated =
      el.parentElement?.dataset.active === "true" ||
      !!el.parentElement?.dataset.departing;
    model.animate(
      quiet.matches ? 0 : clock,
      wind,
      quiet.matches,
      activated,
      el.parentElement?.dataset.travel === "true",
      dt,
    );
    if (inside) {
      hover = pick();
      canvas.style.cursor = hover ? "pointer" : "default";
    }
    model.parts.forEach(({ joint, destination, kind }, i) => {
      const active =
        activated ||
        (nav
          ?.querySelector("a[data-departing]")
          ?.getAttribute("href")
          ?.slice(1) ||
          hover ||
          focus) === destination;
      states[i] += ((active ? 1 : 0) - states[i]) * ease;
      if (kind === 0) joint.rotation.x = -0.1 - 0.35 * states[i];
      if (kind === 1 && !quiet.matches)
        joint.rotation.z += dt * (0.48 + states[i] * 1.6);
      if (kind === 2)
        joint.rotation.y =
          0.45 + Math.sin(clock * 0.55) * 0.15 + states[i] * 0.7;
    });
    if (
      renderer.domElement.width !== width ||
      renderer.domElement.height !== height
    )
      renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = sun.castShadow = shadow;
    renderer.render(scene, camera);
    if (ctx) {
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(renderer.domElement, 0, 0);
    }
    if (!canvas.parentElement) el.appendChild(canvas);
    if (!quiet.matches) request();
  }
  function point(e: MouseEvent) {
    const r = el.getBoundingClientRect();
    pointer.set(
      (2 * (e.clientX - r.left)) / r.width - 1,
      1 - (2 * (e.clientY - r.top)) / r.height,
    );
  }
  el.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "mouse") {
        inside = true;
        point(e);
        request();
      }
    },
    opts,
  );
  el.addEventListener(
    "pointerleave",
    () => {
      inside = false;
      hover = "";
      request();
    },
    opts,
  );
  el.addEventListener(
    "click",
    (e) => {
      point(e);
      const id = pick();
      if (id === "vehicle") {
        el.parentElement
          ?.querySelector<HTMLButtonElement>(".travel-action")
          ?.click();
        return;
      }
      if (id)
        nav?.querySelector<HTMLAnchorElement>('a[href="#' + id + '"]')?.click();
    },
    opts,
  );
  if (!main) {
    // Let the moving vehicle pass in front of a landmark's invisible hit area.
    el.parentElement
      ?.querySelector<HTMLButtonElement>(".landmark-action")
      ?.addEventListener(
        "click",
        (event) => {
          if (!event.detail || (event.target as HTMLElement).closest("span"))
            return;
          point(event);
          if (pick() !== "vehicle") return;
          event.stopPropagation();
          el.parentElement
            ?.querySelector<HTMLButtonElement>(".travel-action")
            ?.click();
        },
        opts,
      );
  }
  for (const name of ["focusin", "pointerover"])
    nav?.addEventListener(
      name,
      (e) => {
        focus = (e.target as HTMLElement).closest("a")?.hash.slice(1) || "";
        request();
      },
      opts,
    );
  for (const name of ["focusout", "pointerleave"])
    nav?.addEventListener(
      name,
      () => {
        focus = "";
        request();
      },
      opts,
    );
  function refresh() {
    if (!visible) return;
    const r = el.getBoundingClientRect();
    scroll = Math.min(
      1,
      Math.max(-1, (innerHeight - 2 * r.top - r.height) / innerHeight),
    );
    request();
  }
  window.addEventListener("scroll", refresh, { ...opts, passive: true });
  quiet.addEventListener("change", request, opts);
  document.addEventListener(
    "visibilitychange",
    () => {
      last = 0;
      request();
    },
    opts,
  );
  renderer.domElement.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      lost = true;
      el.classList.add("map-unavailable");
    },
    opts,
  );
  renderer.domElement.addEventListener(
    "webglcontextrestored",
    () => {
      lost = false;
      el.classList.remove("map-unavailable");
      request();
    },
    opts,
  );
  const state = new MutationObserver(request);
  state.observe(el.parentElement!, {
    attributes: true,
    attributeFilter: ["data-active", "data-travel", "data-departing"],
  });
  const size = new ResizeObserver(resize);
  size.observe(el);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) refresh();
    else {
      cancelAnimationFrame(frame);
      frame = last = 0;
    }
  });
  visibility.observe(el);
  resize();
  return () => {
    events.abort();
    state.disconnect();
    size.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frame);
    model.dispose();
    sun.shadow.dispose();
    canvas.remove();
    if (main) renderer.dispose();
    else releaseSceneBuffer();
  };
}

"use client";

import { useEffect, useRef } from "react";

export function WorldMap() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let stopped = false;
    let cleanup = () => {};
    Promise.all([import("three"), import("./coastal-model")]).then(([THREE, { buildCoast }]) => {
      if (stopped) return;
      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
      } catch { return; }
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-14, 14, 7, -7, .1, 100);
      const coast = buildCoast();
      scene.add(coast.root, coast.field, new THREE.HemisphereLight(0xfff8e8, 0x749c80, 2));
      const sun = new THREE.DirectionalLight(0xffe8ba, 2.4);
      sun.position.set(-8, 14, 10);
      scene.add(sun);
      const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
      let ratio = Math.min(devicePixelRatio || 1, memory <= 4 ? 1 : 1.5);
      renderer.setPixelRatio(ratio);
      element.appendChild(renderer.domElement);
      const motion = matchMedia("(prefers-reduced-motion: reduce)");
      const fine = matchMedia("(pointer: fine)");
      const pointer = new THREE.Vector2();
      const ray = new THREE.Raycaster();
      const aim = new THREE.Vector2();
      let hovered = "";
      let frame = 0, last = 0, visible = false, lost = false, dirty = true;
      let scroll = 0, angle = 0, tilt = 0, wheel = 0;
      let slowFrames = 0;
      let focused = "";
      const poses = [0, 0, 0];
      function request() {
        dirty = true;
        if (!frame && visible && !document.hidden && !lost) frame = requestAnimationFrame(draw);
      }
      function draw(time: number) {
        frame = 0;
        if (!visible || document.hidden || lost) { last = 0; return; }
        if (last && time - last < 32 && !motion.matches) {
          frame = requestAnimationFrame(draw);
          return;
        }
        const dt = last ? Math.min((time - last) / 1000, .05) : .016;
        if (last && time - last > 48) slowFrames++;
        else slowFrames = Math.max(0, slowFrames - 1);
        if (slowFrames > 30 && ratio > 1) {
          ratio = Math.max(1, ratio - .25);
          renderer.setPixelRatio(ratio);
          slowFrames = 0;
        }
        last = time;
        const blend = motion.matches ? 1 : 1 - Math.exp(-dt * 9);
        const targetAngle = fine.matches && !motion.matches ? aim.x * .065 : 0;
        const targetTilt = fine.matches && !motion.matches ? aim.y * .035 : 0;
        angle += (targetAngle - angle) * blend;
        tilt += (targetTilt - tilt) * blend;
        coast.root.rotation.y = angle;
        camera.position.set(0, 12 + tilt * 10 + (motion.matches ? 0 : scroll * .35), 20);
        camera.lookAt(0, 0, 0);
        let moving = Math.abs(angle - targetAngle) + Math.abs(tilt - targetTilt) > .0002;
        coast.parts.forEach(({ joint, destination, kind }) => {
          const target = (hovered || focused) === destination ? 1 : 0;
          poses[kind] += (target - poses[kind]) * blend;
          if (Math.abs(target - poses[kind]) > .001) moving = true;
          if (kind === 0) joint.rotation.x = -.3 * poses[kind];
          if (kind === 1) {
            if (!motion.matches) wheel += dt * (0.35 + poses[kind] * 1.8);
            joint.rotation.z = wheel;
          }
          if (kind === 2) joint.rotation.y = -.65 * poses[kind];
        });
        if (dirty || moving || !motion.matches) renderer.render(scene, camera);
        dirty = false;
        if (moving || !motion.matches) frame = requestAnimationFrame(draw);
        else last = 0;
      }
      function resize() {
        const w = element!.clientWidth, h = element!.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        const ratio = w / h;
        const half = Math.max(15, 7 / ratio);
        camera.left = -half; camera.right = half;
        camera.top = half / ratio; camera.bottom = -half / ratio;
        coast.resizeField(camera.top * .7 / (12 / Math.hypot(12, 20)));
        camera.updateProjectionMatrix();
        request();
      }
      function pick(e: PointerEvent | MouseEvent) {
        const r = renderer.domElement.getBoundingClientRect();
        pointer.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
        ray.setFromCamera(pointer, camera);
        const hit = ray.intersectObjects(coast.parts.map(p => p.object), true)[0];
        let obj: import("three").Object3D | undefined = hit?.object;
        while (obj && !obj.userData.destination) obj = obj.parent ?? undefined;
        return obj?.userData.destination as string | undefined;
      }
      function move(e: PointerEvent) {
        if (e.pointerType !== "mouse") return;
        hovered = pick(e) || "";
        aim.copy(pointer);
        renderer.domElement.style.cursor = hovered ? "pointer" : "default";
        request();
      }
      function leave() { hovered = ""; aim.set(0, 0); request(); }
      const nav = element.closest(".hero")?.querySelector(".world-destinations");
      function focusLink(e: Event) {
        const link = (e.target as HTMLElement).closest("a");
        focused = link?.getAttribute("href")?.replace("#", "") || "";
        request();
      }
      function blurLink(e: Event) {
        if (nav?.contains((e as FocusEvent).relatedTarget as Node | null)) return;
        focused = ""; request();
      }
      nav?.addEventListener("focusin", focusLink);
      nav?.addEventListener("focusout", blurLink);
      function click(e: MouseEvent) {
        const id = pick(e);
        if (id) document.getElementById(id)?.scrollIntoView({ behavior: motion.matches ? "auto" : "smooth" });
      }
      function onScroll() {
        const r = element!.getBoundingClientRect();
        scroll = Math.max(-1, Math.min(1, (innerHeight / 2 - r.top - r.height / 2) / innerHeight));
        request();
      }
      function contextLost(e: Event) { e.preventDefault(); lost = true; element!.classList.add("map-unavailable"); }
      function contextRestored() { lost = false; element!.classList.remove("map-unavailable"); resize(); }
      function visibilityChange() {
        if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; last = 0; }
        else request();
      }
      const size = new ResizeObserver(resize);
      size.observe(element);
      const visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) { onScroll(); request(); }
        else if (frame) { cancelAnimationFrame(frame); frame = 0; last = 0; }
      });
      visibility.observe(element);
      renderer.domElement.addEventListener("pointermove", move);
      renderer.domElement.addEventListener("pointerleave", leave);
      renderer.domElement.addEventListener("click", click);
      renderer.domElement.addEventListener("webglcontextlost", contextLost);
      renderer.domElement.addEventListener("webglcontextrestored", contextRestored);
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", visibilityChange);
      motion.addEventListener("change", request);
      resize();
      cleanup = () => {
        size.disconnect(); visibility.disconnect();
        window.removeEventListener("scroll", onScroll);
        document.removeEventListener("visibilitychange", visibilityChange);
        motion.removeEventListener("change", request);
        nav?.removeEventListener("focusin", focusLink);
        nav?.removeEventListener("focusout", blurLink);
        renderer.domElement.removeEventListener("pointermove", move);
        renderer.domElement.removeEventListener("pointerleave", leave);
        renderer.domElement.removeEventListener("click", click);
        renderer.domElement.removeEventListener("webglcontextlost", contextLost);
        renderer.domElement.removeEventListener("webglcontextrestored", contextRestored);
        if (frame) cancelAnimationFrame(frame);
        coast.dispose(); renderer.dispose(); renderer.domElement.remove();
      };
    }).catch(() => {});
    return () => { stopped = true; cleanup(); };
  }, []);
  return <div className="world-map">
    <div className="coast-fallback" aria-hidden="true">
      <svg viewBox="0 0 600 190" preserveAspectRatio="none" focusable="false">
        <rect width="600" height="190" fill="#bdebf0" />
        {Array.from({ length: 12 }, (_, row) => Array.from({ length: 30 }, (_, col) => {
          const p = Math.min(1, row / 7);
          const color = [189 + (145 - 189) * p, 235 + (196 - 235) * p, 240 + (119 - 240) * p];
          return <rect key={row * 30 + col} x={col * 20} y={48 + row * 12} width="20.2" height="12.2"
            fill={`rgb(${color.map(Math.round).join(",")})`} />;
        }))}
        {[0, 1, 2].map((n) => <g key={n} transform={`translate(${100 + n * 175} 100)`}>
          <path fill="#e8c995" d="M0 0h55v-32H0Z" />
          <path fill="#a87952" d="m55 0 12-6v-32l-12 6Z" />
          <path fill={["#c77451", "#ae855b", "#528c83"][n]} d="m-4-32 12-8h52l11 8H-4Z" />
          <path fill="#72583e" d="M20 0v-20h10V0Z" />
        </g>)}
      </svg>
    </div>
    <div ref={host} className="world-map-canvas" aria-hidden="true" />
  </div>;
}

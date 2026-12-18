"use client";

import { useEffect, useRef } from "react";
export function WorldMap() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let stopped = false;
    let cleanup = () => {};
    import("three")
      .then((THREE) => {
        if (stopped) return;
        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-9, 9, 4.5, -4.5, 0.1, 100);
        camera.position.set(12, 15, 20);
        camera.lookAt(0, 0, 0);
        let renderer: import("three").WebGLRenderer;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: false,
            alpha: true,
            powerPreference: "low-power",
          });
        } catch {
          return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);
        element.appendChild(renderer.domElement);
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const materials = new Map<
          number,
          import("three").MeshLambertMaterial
        >();
        function block(
          group: import("three").Group,
          x: number,
          y: number,
          z: number,
          w: number,
          h: number,
          d: number,
          color: number,
        ) {
          let material = materials.get(color);
          if (!material) {
            material = new THREE.MeshLambertMaterial({ color });
            materials.set(color, material);
          }
          const mesh = new THREE.Mesh(geometry, material);
          mesh.position.set(x, y, z);
          mesh.scale.set(w, h, d);
          group.add(mesh);
        }
        scene.add(new THREE.HemisphereLight(0xffffff, 0x71966c, 2.2));
        const sun = new THREE.DirectionalLight(0xfff4d6, 2.2);
        sun.position.set(-8, 14, 10);
        scene.add(sun);
        const world = new THREE.Group();
        scene.add(world);
        block(world, 0, -0.65, 0, 24, 1, 11, 0x986d4c);
        block(world, 0, -0.05, 0, 24, 0.28, 11, 0x77af67);
        block(world, 0, 0.12, 1.8, 23, 0.08, 1.15, 0xdac296);
        const destinations = ["projects", "experience", "about"];
        const buildings: import("three").Group[] = [];
        for (let i = 0; i < 3; i++) {
          const house = new THREE.Group();
          house.position.set((i - 1) * 5, 0, -1);
          house.userData.destination = destinations[i];
          world.add(house);
          buildings.push(house);
          block(
            house,
            0,
            0.8,
            0,
            2.8,
            1.6,
            2.2,
            [0xe5c48e, 0xd9bd88, 0xf1d7a8][i],
          );
          block(
            house,
            0,
            1.75,
            0,
            3.2,
            0.35,
            2.6,
            [0xc47754, 0x947c58, 0xb26b59][i],
          );
          block(house, 0, 0.48, 1.14, 0.55, 0.95, 0.1, 0x825b3d);
          block(house, -0.85, 0.95, 1.14, 0.48, 0.42, 0.1, 0x75b5b1);
          block(house, 0.85, 0.95, 1.14, 0.48, 0.42, 0.1, 0x75b5b1);
          if (i === 0) {
            block(house, 0, 1.25, 1.3, 2.4, 0.14, 0.65, 0xf5e3b2);
            block(house, 0, 1.15, 1.62, 2.4, 0.15, 0.12, 0xbd7054);
          }
          if (i === 1) {
            block(house, 0, 2.5, 0, 0.45, 1.3, 0.45, 0x8b6747);
            block(house, 0, 3.1, 0, 1.6, 0.18, 0.25, 0xe0b66e);
          }
          if (i === 2) {
            block(house, 1.25, 2.1, -0.5, 0.4, 0.8, 0.4, 0xa56b50);
          }
        }
        for (const x of [-11, -8, -2.8, 2.8, 8, 11]) {
          block(world, x, 0.75, -2.6, 0.4, 1.5, 0.4, 0x846143);
          block(world, x, 1.8, -2.6, 1.4, 1.1, 1.3, 0x5d9a67);
          block(world, x + 0.25, 2.35, -2.6, 0.85, 0.45, 0.8, 0x86b96e);
        }
        for (const [x, z] of [[-10, 3.8], [-7.5, 3.2], [-3, 4], [1.5, 3.6], [7.4, 3.7], [10, 4]]) {
          block(world, x, .18, z, .7, .18, .55, 0x98c77d);
          block(world, x + .2, .32, z, .13, .17, .13, 0xf8df94);
        }
        const clouds = [-8, 7].map((x) => {
          const cloud = new THREE.Group();
          cloud.position.set(x, 5.5, -5);
          block(cloud, 0, 0, 0, 2.8, .55, .75, 0xf4fff7);
          block(cloud, -.5, .38, 0, 1.3, .35, .7, 0xf4fff7);
          block(cloud, .7, .25, 0, .85, .3, .7, 0xf4fff7);
          world.add(cloud);
          return { cloud, x };
        });
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let hovered: string | undefined;
        let animationFrame = 0;
        let previousTime = 0;
        let previousDraw = 0;
        let cloudTime = 0;
        let visible = false;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        function animate(time: number) {
          animationFrame = 0;
          if (!visible || document.hidden) { previousTime = 0; return; }
          if (time - previousDraw < 33 && !reducedMotion.matches) {
            animationFrame = requestAnimationFrame(animate);
            return;
          }
          previousDraw = time;
          const elapsed = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0.016;
          previousTime = time;
          cloudTime += elapsed;
          const amount = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed * 10);
          let moving = false;
          buildings.forEach((building) => {
            const target = building.userData.destination === hovered ? 0.25 : 0;
            building.position.y += (target - building.position.y) * amount;
            if (Math.abs(target - building.position.y) > 0.001) moving = true;
            else building.position.y = target;
          });
          if (!reducedMotion.matches) {
            clouds.forEach(({ cloud, x }, index) => {
              cloud.position.x = x + Math.sin(cloudTime * .25 + index * 2) * .65;
            });
          }
          renderer.render(scene, camera);
          if ((moving || !reducedMotion.matches) && !document.hidden) animationFrame = requestAnimationFrame(animate);
          else previousTime = 0;
        }
        function requestRender() {
          if (!animationFrame && visible && !document.hidden) animationFrame = requestAnimationFrame(animate);
        }
        function pick(event: MouseEvent) {
          const rect = renderer.domElement.getBoundingClientRect();
          pointer.set(
            ((event.clientX - rect.left) / rect.width) * 2 - 1,
            -((event.clientY - rect.top) / rect.height) * 2 + 1,
          );
          raycaster.setFromCamera(pointer, camera);
          const hit = raycaster.intersectObjects(buildings, true)[0];
          let item: import("three").Object3D | undefined = hit?.object;
          while (item && !item.userData.destination)
            item = item.parent ?? undefined;
          return item?.userData.destination as string | undefined;
        }
        function move(event: PointerEvent) {
          const destination = pick(event);
          renderer.domElement.style.cursor = destination ? "pointer" : "default";
          if (destination === hovered) return;
          hovered = destination;
          requestRender();
        }
        function leave() {
          hovered = undefined;
          requestRender();
        }
        function click(event: MouseEvent) {
          const id = pick(event);
          if (id)
            document
              .getElementById(id)
              ?.scrollIntoView({
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "auto"
                  : "smooth",
              });
        }
        renderer.domElement.addEventListener("pointermove", move);
        renderer.domElement.addEventListener("pointerleave", leave);
        renderer.domElement.addEventListener("click", click);
        document.addEventListener("visibilitychange", requestRender);
        reducedMotion.addEventListener?.("change", requestRender);
        function resize() {
          const width = element!.clientWidth;
          if (!width) return;
          const height = element!.clientHeight || Math.max(200, Math.min(330, width * 0.4));
          renderer.setSize(width, height, false);
          const ratio = width / height;
          const halfWidth = Math.max(14, 6 * ratio);
          camera.left = -halfWidth;
          camera.right = halfWidth;
          camera.top = halfWidth / ratio;
          camera.bottom = -halfWidth / ratio;
          camera.updateProjectionMatrix();
          renderer.render(scene, camera);
        }
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
        observer?.observe(element);
        const visibility = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) requestRender();
          else if (animationFrame) { cancelAnimationFrame(animationFrame); animationFrame = 0; previousTime = 0; }
        });
        if (visibility) visibility.observe(element);
        else { visible = true; requestRender(); }
        window.addEventListener("resize", resize);
        resize();
        cleanup = () => {
          observer?.disconnect();
          visibility?.disconnect();
          window.removeEventListener("resize", resize);
          document.removeEventListener("visibilitychange", requestRender);
          reducedMotion.removeEventListener?.("change", requestRender);
          renderer.domElement.removeEventListener("pointermove", move);
          renderer.domElement.removeEventListener("pointerleave", leave);
          renderer.domElement.removeEventListener("click", click);
          if (animationFrame) cancelAnimationFrame(animationFrame);
          geometry.dispose();
          materials.forEach((material) => material.dispose());
          renderer.dispose();
          renderer.domElement.remove();
        };
      })
      .catch(() => {});
    return () => {
      stopped = true;
      cleanup();
    };
  }, []);

  return (
    <div className="world-map">
      <div ref={host} className="world-map-canvas" aria-hidden="true" />
    </div>
  );
}

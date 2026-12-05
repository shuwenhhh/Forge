import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildTower } from "./model";
import type { PartId } from "./parts";

export function createScene(
  canvas: HTMLCanvasElement,
  select: (id: PartId) => void,
  explode: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0xffffff, 0);
  renderer.shadowMap.enabled = true;
  const scene = new T.Scene();
  const floor = new T.Mesh(
    new T.PlaneGeometry(32, 32),
    new T.ShadowMaterial({ opacity: 0.12 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const camera = new T.OrthographicCamera(-4, 4, 3, -3, 0.1, 100);
  camera.position.set(3.2, 2.6, 9);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.12, 0);
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.minZoom = 0.65;
  controls.maxZoom = 3;
  controls.update();
  scene.add(new T.HemisphereLight(0xffffff, 0xb1b5ba, 2.0));
  for (const [x, y, z, intensity] of [
    [4, 6, 5, 3],
    [-4, 1, 3, 1.7],
    [1, 4, -4, 2.5],
  ]) {
    const light = new T.DirectionalLight(0xfffaf4, intensity);
    light.position.set(x, y, z);
    if (x === 4) {
      light.castShadow = true;
      Object.assign(light.shadow.camera, {
        left: -6,
        right: 6,
        top: 6,
        bottom: -6,
      });
      light.shadow.camera.updateProjectionMatrix();
      light.shadow.mapSize.set(1024, 1024);
      light.shadow.normalBias = 0.012;
    }
    scene.add(light);
  }
  let disposed = false;
  const { assemblies, textures } = buildTower(() => {
    if (!disposed) invalidate();
  });
  const groups = assemblies.map((a) => a.group);
  scene.add(...groups);
  let selected: PartId | null = null;
  let inspectRadius = 1;
  const overviewDirection = camera.position.clone().sub(controls.target);
  let fraction = 0,
    target = 0,
    lastTime = 0,
    job = 0;
  let width = 1,
    height = 1;
  function frame(now: number) {
    job = 0;
    const dt = Math.min((now - lastTime) / 1000, 0.06);
    lastTime = now;
    fraction += (target - fraction) * (1 - Math.exp(-dt * 8));
    if (Math.abs(target - fraction) < 0.002) fraction = target;
    if (!selected) {
      for (const { group, travel, turn, id } of assemblies) {
        group.visible = id !== "aio" || fraction > 0.06;
        group.position.copy(travel).multiplyScalar(fraction);
        group.rotation.set(0, turn * fraction, 0);
        if (id === "aio") {
          // The optional cooler appears on a separate display position outside the chassis.
          group.position.copy(travel);
          group.scale.setScalar(
            Math.min(1, Math.max(0.001, (fraction - 0.06) / 0.4)),
          );
        }
      }
      const centerX = 1.28 * fraction;
      camera.position.x += centerX - controls.target.x;
      controls.target.x = centerX;
      floor.position.y = -1.86 - 0.59 * fraction;
    }
    const aspect = width / height;
    const vertical = selected
      ? (2.15 * inspectRadius) / Math.min(1, aspect)
      : Math.max(4.9 + 2 * fraction, (4.8 + 5.9 * fraction) / aspect);
    camera.top = vertical / 2;
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    if (fraction !== target) invalidate();
  }
  function invalidate() {
    if (!job) job = requestAnimationFrame(frame);
  }
  const resize = new ResizeObserver(() => {
    const bounds = canvas.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    renderer.setSize(width, height, false);
    invalidate();
  });
  resize.observe(canvas);
  controls.addEventListener("change", invalidate);
  const ray = new T.Raycaster();
  let startX = 0,
    startY = 0,
    dragged = false;
  function down(e: PointerEvent) {
    startX = e.clientX;
    startY = e.clientY;
    dragged = !e.isPrimary;
  }
  function move(e: PointerEvent) {
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 5) dragged = true;
  }
  function up(e: PointerEvent) {
    if (dragged || e.button !== 0 || !e.isPrimary) return;
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - b.left)) / b.width - 1,
        1 - (2 * (e.clientY - b.top)) / b.height,
      ),
      camera,
    );
    if (selected) return;
    const hit = ray.intersectObjects(
      groups.filter((group) => group.visible),
      true,
    )[0];
    if (hit) {
      if (target === 0) explode();
      else select(hit.object.userData.part);
    }
  }
  function keys(e: KeyboardEvent) {
    const directions: Record<string, [number, number]> = {
      ArrowLeft: [-0.15, 0],
      ArrowRight: [0.15, 0],
      ArrowUp: [0, -0.12],
      ArrowDown: [0, 0.12],
    };
    const offset = directions[e.key];
    if (!offset) return;
    e.preventDefault();
    const spherical = new T.Spherical().setFromVector3(
      camera.position.clone().sub(controls.target),
    );
    spherical.theta += offset[0];
    spherical.phi += offset[1];
    spherical.makeSafe();
    camera.position.setFromSpherical(spherical).add(controls.target);
    controls.update();
  }
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("keydown", keys);
  invalidate();
  return {
    spread(value: number) {
      target = value;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches)
        fraction = value;
      invalidate();
    },
    inspect(id: PartId | null) {
      if (id === selected) return;
      if (!selected)
        overviewDirection
          .copy(camera.position)
          .sub(controls.target)
          .normalize()
          .multiplyScalar(10);
      selected = id;
      floor.visible = !id;
      camera.zoom = 1;
      controls.target.set(id ? 0 : 1.28 * fraction, id ? 0 : 0.12, 0);
      if (id) {
        const bounds = new T.Box3();
        let index = 0;
        for (const part of assemblies) {
          const g = part.group;
          g.visible = part.id === id;
          if (!g.visible) continue;
          g.scale.setScalar(1);
          g.rotation.set(0, 0, 0);
          g.position
            .copy(part.travel)
            .multiplyScalar(id === "chassis" || id === "cooling" ? 0.5 : 0);
          // Display all four DIMMs face-on in individual rows for close inspection.
          if (id === "memory") {
            g.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
            const center = new T.Box3()
              .setFromObject(g)
              .getCenter(new T.Vector3());
            g.position.sub(center);
            g.position.y += 0.4 - index * 0.27;
          }
          if (id === "graphics")
            g.position.set(index * 0.28, -index * 0.08, index * 0.12);
          bounds.expandByObject(g);
          index++;
        }
        const center = bounds.getCenter(new T.Vector3());
        // Center in model space so the entire selected component or kit orbits together.
        for (const part of assemblies)
          if (part.group.visible) part.group.position.sub(center);
        inspectRadius = bounds.getBoundingSphere(new T.Sphere()).radius;
        const direction =
          id === "graphics"
            ? new T.Vector3(-3, 5, 8)
            : new T.Vector3(1.4, 1.8, 9);
        camera.position.copy(direction.normalize().multiplyScalar(10));
      } else {
        camera.position.copy(controls.target).add(overviewDirection);
      }
      controls.update();
      invalidate();
    },
    dispose() {
      disposed = true;
      resize.disconnect();
      cancelAnimationFrame(job);
      controls.removeEventListener("change", invalidate);
      controls.dispose();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("keydown", keys);
      const materials = new Set<T.Material>();
      scene.traverse((obj) => {
        if (obj instanceof T.DirectionalLight) obj.shadow.dispose();
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose();
          materials.add(obj.material);
        }
      });
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}

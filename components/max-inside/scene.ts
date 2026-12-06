import * as T from "three";
import { productFov } from "./lens";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { assetRoot, pickingOrder, componentId, type MeshId, type PartId } from "./parts";

type Point = [number, number, number];
// Component centers in the exploded display, in the same units as the Blender export.
const explodedCenters: Record<MeshId, Point> = {
  chassis: [-4.6, 2.35, -1.0],
  board: [0.2, 3.7, -1.8],
  processor: [2.75, 4.65, 1.2],
  memory: [4.95, 4.0, 1.0],
  storage: [3.65, 3.14, 1.6],
  cooling: [-0.9, 7.1, 0.4],
  graphics1: [2.15, 2.23, 2.3],
  graphics2: [2.2, 0.91, 2.45],
  power: [-0.65, -0.5, 0.7],
  intake: [6.25, 1.18, -0.75],
};
const defaultDirection = new T.Vector3(7, 5.62 - 2.57, 21.4).normalize();
const assembledCenter = new T.Vector3(0, 2.57, 0);
const explodedCenter = new T.Vector3(0.25, 3.15, 0);

function disposeModel(root: T.Object3D) {
  const materials = new Set<T.Material>();
  root.traverse((object) => {
    if (!(object instanceof T.Mesh)) return;
    object.geometry.dispose();
    for (const m of Array.isArray(object.material)
      ? object.material
      : [object.material])
      materials.add(m);
  });
  materials.forEach((m) => m.dispose());
}

export async function createScene(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
) {
  const response = await fetch(assetRoot + "tower.glb.gz", { signal });
  if (!response.ok) throw new Error("Model download failed");
  const bytes = await response.arrayBuffer();
  const header = new Uint8Array(bytes, 0, 2);
  const glb =
    header[0] === 31 && header[1] === 139
      ? await new Response(
          new Blob([bytes])
            .stream()
            .pipeThrough(new DecompressionStream("gzip")),
        ).arrayBuffer()
      : bytes;
  const { scene: model } = await new GLTFLoader().parseAsync(glb, "");
  if (signal.aborted) {
    disposeModel(model);
    throw new DOMException("Aborted", "AbortError");
  }
  const groups = pickingOrder.map((id) => {
    const group = model.getObjectByName(id);
    if (!group) throw new Error("Missing model component " + id);
    const bounds = new T.Box3().setFromObject(group);
    const center = bounds.getCenter(new T.Vector3());
    const travel = new T.Vector3(...explodedCenters[id]).sub(center);
    group.traverse((o) => {
      o.userData.part = componentId(id);
    });
    return { id: componentId(id), group, bounds, travel };
  });
  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (error) {
    disposeModel(model);
    throw error;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const world = new T.Scene();
  world.add(model, new T.HemisphereLight(0xffffff, 0xb8c0c6, 1));
  const pmrem = new T.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const lightMap = pmrem.fromScene(room, 0.04);
  world.environment = lightMap.texture;
  world.environmentIntensity = 0.85;
  room.dispose();
  pmrem.dispose();
  const key = new T.DirectionalLight(0xfffaf3, 2.25);
  key.position.set(-4, 9, 7);
  world.add(key);
  const camera = new T.PerspectiveCamera(productFov, 1, 0.1, 500);
  const frustumSlope = 2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2));
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  let selected: PartId | null = null,
    amount = 0,
    target = 0;
  let width = 1,
    height = 1,
    frame = 0,
    last = 0,
    partSpan = 1;
  const savedDirection = defaultDirection.clone();
  const nextCenter = new T.Vector3();
  const offset = new T.Vector3();
  let fitDistance = 0;
  function updateFraming(reset: boolean) {
    const aspect = width / height;
    const span = selected
      ? partSpan / Math.min(1, aspect)
      : Math.max(6.7 + 4.7 * amount, (7.8 + 9.1 * amount) / aspect);
    const distance = span / frustumSlope;
    // Keep the user's dolly relative to the new fit during resize and explosion.
    offset.copy(camera.position).sub(controls.target);
    const scale = reset || !fitDistance ? 1 : offset.length() / fitDistance;
    // Keep the orbit outside the visible assembly even at maximum dolly.
    controls.minDistance = selected ? partSpan * 0.51 : 4 + 4.3 * amount;
    controls.maxDistance = distance / 0.65;
    if (reset || distance !== fitDistance) {
      camera.position.copy(controls.target).add(offset.setLength(T.MathUtils.clamp(distance * scale, controls.minDistance, controls.maxDistance)));
      fitDistance = distance;
    }
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }
  function orient(center: T.Vector3, direction: T.Vector3) {
    controls.target.copy(center);
    camera.position.copy(center).add(direction);
    updateFraming(true);
    controls.update();
  }
  function draw(time: number) {
    frame = 0;
    const dt = Math.min(0.06, (time - last) / 1000);
    last = time;
    if (!selected) {
      amount += (target - amount) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - amount) < 0.002) amount = target;
      for (const p of groups)
        p.group.position.copy(p.travel).multiplyScalar(amount);
      nextCenter.lerpVectors(assembledCenter, explodedCenter, amount);
      camera.position.add(nextCenter.clone().sub(controls.target));
      controls.target.copy(nextCenter);
    }
    updateFraming(false);
    renderer.render(world, camera);
    if (!selected && amount !== target) invalidate();
  }
  function invalidate() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect();
    width = Math.max(1, r.width);
    height = Math.max(1, r.height);
    renderer.setSize(width, height, false);
    invalidate();
  });
  resize.observe(canvas);
  controls.addEventListener("change", invalidate);
  orient(assembledCenter, defaultDirection);
  const ray = new T.Raycaster();
  return {
    hit(x: number, y: number): PartId | null {
      if (selected) return null;
      ray.setFromCamera(new T.Vector2(2 * x - 1, 1 - 2 * y), camera);
      return (
        ray.intersectObjects(model.children, true)[0]?.object.userData.part ??
        null
      );
    },
    resetOverview() {
      amount = target = 0;
      orient(assembledCenter, defaultDirection);
      invalidate();
    },
    spread(open: boolean) {
      target = open ? 1 : 0;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches)
        amount = target;
      invalidate();
    },
    inspect(id: PartId | null) {
      if (selected === id) return;
      if (!selected)
        savedDirection.copy(camera.position).sub(controls.target).normalize();
      selected = id;
      for (const p of groups) {
        p.group.visible = !id || p.id === id;
        p.group.position.copy(p.travel).multiplyScalar(id ? 0 : amount);
      }
      if (id) {
        const bounds = new T.Box3();
        for (const p of groups) if (p.id === id) bounds.union(p.bounds);
        const size = bounds.getSize(new T.Vector3());
        partSpan = size.length() * 1.16;
        const direction = id.startsWith("graphics")
          ? new T.Vector3(1.8, 3.5, 5)
          : id === "memory" || id === "intake"
            ? new T.Vector3(5, 1.2, 2.5)
            : defaultDirection;
        orient(bounds.getCenter(new T.Vector3()), direction);
      } else
        orient(
          nextCenter.lerpVectors(assembledCenter, explodedCenter, amount),
          savedDirection,
        );
      invalidate();
    },
    orbit(key: string) {
      const angular: Record<string, Point> = {
        ArrowLeft: [-0.14, 0, 0],
        ArrowRight: [0.14, 0, 0],
        ArrowUp: [0, -0.14, 0],
        ArrowDown: [0, 0.14, 0],
      };
      const delta = angular[key];
      if (!delta) return;
      const spherical = new T.Spherical().setFromVector3(
        camera.position.clone().sub(controls.target),
      );
      spherical.theta += delta[0];
      spherical.phi += delta[1];
      spherical.makeSafe();
      camera.position.setFromSpherical(spherical).add(controls.target);
      controls.update();
    },
    dispose() {
      resize.disconnect();
      cancelAnimationFrame(frame);
      controls.removeEventListener("change", invalidate);
      controls.dispose();
      disposeModel(model);
      lightMap.dispose();
      renderer.dispose();
    },
  };
}

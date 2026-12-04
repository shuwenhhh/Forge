import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { PartId } from "./parts";

type XYZ = [number, number, number];
export type Assembly = {
  group: T.Group;
  travel: T.Vector3;
  turn: number;
  id: PartId;
};
const charcoal = "#303438",
  frame = "#50555b",
  satin = "#a7aeb2",
  gold = "#bb9c67",
  pcb = "#284039";

export function buildTower() {
  const assemblies: Assembly[] = [];
  const materials = new Map<string, T.MeshStandardMaterial>();
  const textures: T.Texture[] = [];
  // Merge repeated fins, contacts and grille bars into one draw call per finish per assembly.
  function assembly(id: PartId, travel: XYZ, turn = 0) {
    const group = new T.Group();
    assemblies.push({ group, travel: new T.Vector3(...travel), turn, id });
    const batches = new Map<string, T.BufferGeometry[]>();
    function shape(
      geometry: T.BufferGeometry,
      position: XYZ,
      color: string,
      rotation: XYZ = [0, 0, 0],
    ) {
      geometry.rotateX(rotation[0]);
      geometry.rotateY(rotation[1]);
      geometry.rotateZ(rotation[2]);
      geometry.translate(...position);
      if (!batches.has(color)) batches.set(color, []);
      batches.get(color)!.push(geometry);
    }
    function box(size: XYZ, position: XYZ, color = charcoal, rotation?: XYZ) {
      shape(new T.BoxGeometry(...size), position, color, rotation);
    }
    function wheel(
      radius: number,
      depth: number,
      position: XYZ,
      color: string,
      rotation: XYZ = [0, 0, 0],
    ) {
      shape(
        new T.CylinderGeometry(radius, radius, depth, 32),
        position,
        color,
        rotation,
      );
    }
    function lettering(label: string, width: number, position: XYZ) {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 64;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#d8dde0";
      ctx.font = "bold 38px Arial";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 6, 34);
      const texture = new T.CanvasTexture(canvas);
      texture.colorSpace = T.SRGBColorSpace;
      textures.push(texture);
      const mesh = new T.Mesh(
        new T.PlaneGeometry(width, width / 10),
        new T.MeshBasicMaterial({
          map: texture,
          transparent: true,
          depthWrite: false,
        }),
      );
      mesh.position.set(...position);
      group.add(mesh);
    }
    function finish() {
      for (const [color, geometries] of batches) {
        const key = id + color;
        if (!materials.has(key))
          materials.set(
            key,
            new T.MeshStandardMaterial({
              color,
              metalness: 0.38,
              roughness: 0.48,
            }),
          );
        const merged = mergeGeometries(geometries);
        const mesh = new T.Mesh(merged, materials.get(key));
        mesh.castShadow = mesh.receiveShadow = true;
        group.add(mesh);
        geometries.forEach((g) => g.dispose());
      }
      group.traverse((child) => {
        child.userData.part = id;
      });
    }
    return { box, wheel, lettering, finish };
  }
  // X runs rear to front, Y runs bottom to top, Z runs toward the removable side.
  const shell = assembly("chassis", [0, 0, 0]);
  for (const x of [-1.48, 1.48])
    for (const z of [-0.67, 0.67]) {
      shell.box([0.085, 3.35, 0.085], [x, 0, z], frame);
      shell.wheel(0.115, 0.11, [x * 0.93, -1.78, z * 0.82], charcoal);
    }
  for (const y of [-1.66, 1.66]) {
    for (const z of [-0.67, 0.67])
      shell.box([3.04, 0.09, 0.085], [0, y, z], frame);
    for (const x of [-1.48, 1.48])
      shell.box([0.085, 0.09, 1.38], [x, y, 0], frame);
  }
  shell.box([3.01, 0.08, 1.36], [0, -1.69, 0]);
  for (let i = 0; i < 8; i++)
    shell.box([0.065, 0.045, 0.85], [-1.48, -1.05 + i * 0.12, 0], satin);
  shell.finish();
  for (const side of [-1, 1]) {
    const panel = assembly(
      "chassis",
      side === 1 ? [-1.85, 0.08, 1.4] : [0.64, 0.06, -1.28],
      side === 1 ? -0.95 : 0.4,
    );
    const z = side * 0.72;
    // Open grille reveals the card edges even when the side is fitted.
    panel.box([0.82, 3.25, 0.044], [1.1, 0, z]);
    for (const y of [-1.53, 1.53]) panel.box([2.18, 0.2, 0.046], [-0.41, y, z]);
    for (let i = 0; i < 40; i++)
      panel.box([0.033, 2.9, 0.035], [-1.48 + i * 0.055, 0, z], frame);
    for (const x of [-1.4, 1.38])
      for (const y of [-1.52, 1.52])
        panel.wheel(0.035, 0.055, [x, y, z + 0.015], satin, [
          Math.PI / 2,
          0,
          0,
        ]);
    panel.finish();
  }
  const lid = assembly("chassis", [0, 1.08, 0]);
  for (let i = 0; i < 41; i++)
    lid.box([0.042, 0.045, 1.36], [-1.48 + i * 0.074, 1.72, 0]);
  for (const z of [-0.66, 0.66])
    lid.box([3.04, 0.07, 0.048], [0, 1.72, z], frame);
  lid.finish();
  const front = assembly("chassis", [1.5, 0, 0]);
  for (let i = 0; i < 26; i++)
    front.box([0.08, 3.24, 0.026], [1.54, 0, -0.66 + i * 0.052]);
  for (const y of [-1.63, 1.63])
    front.box([0.12, 0.09, 1.41], [1.54, y, 0], frame);
  front.box([0.1, 0.25, 1.34], [1.54, -1.48, 0]);
  front.box([0.018, 0.022, 0.3], [1.6, -1.49, 0], "#7c9dae");
  front.finish();

  const board = assembly("board", [0, 0.06, -0.17]);
  board.box([2.52, 2.55, 0.055], [-0.11, 0.15, -0.54], pcb);
  for (const x of [-1.28, 1.04])
    for (const y of [-1.04, 1.32])
      board.wheel(0.05, 0.04, [x, y, -0.49], satin, [Math.PI / 2, 0, 0]);
  for (const y of [-0.15, -0.71])
    board.box([1.95, 0.09, 0.1], [-0.15, y, -0.45], satin);
  board.box([0.23, 0.91, 0.27], [-1.23, 0.82, -0.37], satin);
  for (let i = 0; i < 19; i++)
    board.box([0.045, 0.22, 0.12], [-0.86 + i * 0.074, 1.22, -0.43], frame);
  // VRM heatsink, solder lands and routing around the socket and expansion slots.
  for (let i = 0; i < 18; i++) {
    board.box([0.014, 0.005, 0.65], [-1.12 + i * 0.029, 0.95, -0.44], frame, [
      Math.PI / 2,
      0,
      0,
    ]);
    board.box(
      [0.012, 0.23, 0.005],
      [0.47 + i * 0.025, -0.82, -0.504],
      "#718077",
    );
  }
  for (const x of [-1.06, -0.8, -0.54, 0.39, 0.65, 0.91]) {
    board.wheel(0.045, 0.075, [x, 0.25, -0.46], satin, [Math.PI / 2, 0, 0]);
    board.box([0.1, 0.07, 0.024], [x, -0.43, -0.488], charcoal);
  }
  board.box([0.4, 0.34, 0.08], [0.79, -0.43, -0.46], frame);
  board.lettering("FORGE   /   TRX50", 0.82, [-0.6, -0.45, -0.47]);
  board.finish();
  const cooler = assembly("processor", [-0.28, 0.72, 0.69]);
  for (const x of [-0.49, -0.05]) {
    for (let i = 0; i < 18; i++)
      cooler.box([0.32, 0.028, 0.55], [x, 0.46 + i * 0.035, -0.01], satin);
    for (const z of [-0.18, 0.16])
      cooler.wheel(0.038, 0.73, [x, 0.73, z], gold);
  }
  cooler.box([0.085, 0.64, 0.62], [-0.28, 0.75, -0.01], "#4b403a");
  cooler.finish();
  const ram = assembly("memory", [0.24, 0.87, 0.24]);
  for (const x of [-0.96, -0.8, 0.48, 0.64]) {
    ram.box([0.062, 0.92, 0.21], [x, 0.72, -0.3], pcb);
    for (let i = 0; i < 7; i++)
      ram.box([0.072, 0.08, 0.13], [x, 0.4 + i * 0.104, -0.29]);
    ram.box([0.067, 0.9, 0.025], [x, 0.72, -0.18], satin);
  }
  ram.finish();
  const drive = assembly("storage", [0.72, -0.03, 1.03]);
  drive.box([0.68, 0.16, 0.035], [0.18, 0.045, -0.44], pcb);
  for (let i = 0; i < 3; i++)
    drive.box([0.14, 0.12, 0.035], [-0.03 + i * 0.18, 0.045, -0.408]);
  drive.finish();
  for (const [index, y] of [-0.24, -0.82].entries()) {
    const card = assembly("graphics", [
      -0.3 - index * 0.18,
      -0.08 - index * 0.29,
      1.12 + index * 0.27,
    ]);
    card.box([2.33, 0.25, 0.87], [-0.12, y, 0.02], "#373c3f");
    card.box([2.36, 0.045, 0.89], [-0.12, y + 0.15, 0.02], "#585d60");
    card.box([0.05, 0.34, 0.96], [-1.32, y, 0.02], satin);
    card.box([1.35, 0.065, 0.055], [-0.2, y - 0.16, -0.4], gold);
    for (let i = 0; i < 63; i++)
      card.box([0.015, 0.15, 0.035], [-1.17 + i * 0.032, y, 0.47], gold);
    // Axial view of the blower intake and the branded edge of each active card.
    card.wheel(0.33, 0.025, [0.65, y + 0.186, 0.02], "#202326");
    for (let i = 0; i < 21; i++) {
      const a = (i * 2 * Math.PI) / 21;
      card.box(
        [0.14, 0.018, 0.025],
        [0.65 + 0.22 * Math.cos(a), y + 0.203, 0.02 + 0.22 * Math.sin(a)],
        frame,
        [0, -a - 0.5, 0],
      );
    }
    card.wheel(0.095, 0.026, [0.65, y + 0.21, 0.02], charcoal);
    card.lettering("RTX PRO 6000   /   MAX-Q", 1.02, [-0.53, y + 0.104, 0.483]);
    card.finish();
  }
  const fans = assembly("cooling", [0.8, 0.18, 0]);
  for (const y of [-0.67, 0.64]) {
    const x = 1.3;
    for (const edge of [-0.56, 0.56]) {
      fans.box([0.13, 1.16, 0.06], [x, y, edge]);
      fans.box([0.13, 0.06, 1.16], [x, y + edge, 0]);
    }
    fans.wheel(0.145, 0.15, [x, y, 0], frame, [0, 0, Math.PI / 2]);
    for (let i = 0; i < 9; i++) {
      const a = (i * 2 * Math.PI) / 9;
      fans.box(
        [0.075, 0.32, 0.14],
        [x, y + 0.34 * Math.cos(a), 0.34 * Math.sin(a)],
        charcoal,
        [a + 0.37, 0, 0],
      );
    }
  }
  fans.finish();
  const psu = assembly("power", [0, -0.65, 0.15]);
  psu.box([1.55, 0.48, 1.16], [-0.62, -1.4, 0]);
  for (let i = 0; i < 18; i++)
    psu.box([0.038, 0.29, 0.025], [-1.29 + i * 0.074, -1.4, 0.586], frame);
  psu.lettering("FORGE   /   POWER", 0.69, [-0.65, -1.39, 0.608]);
  psu.finish();
  return { assemblies, textures };
}

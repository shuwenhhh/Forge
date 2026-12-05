import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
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

export function buildTower(onTextureReady: () => void) {
  const assemblies: Assembly[] = [];
  const materials = new Map<string, T.MeshStandardMaterial>();
  const textures: T.Texture[] = [];
  const loader = new T.TextureLoader();
  const surfaceMaps = new Map<string, T.Texture>();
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
    function rounded(
      size: XYZ,
      position: XYZ,
      radius: number,
      color = charcoal,
    ) {
      shape(new RoundedBoxGeometry(...size, 2, radius), position, color);
    }
    function hose(points: XYZ[], radius: number, color: string) {
      const curve = new T.CatmullRomCurve3(
        points.map((p) => new T.Vector3(...p)),
      );
      shape(new T.TubeGeometry(curve, 32, radius, 10, false), [0, 0, 0], color);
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
    function surface(
      file: string,
      width: number,
      height: number,
      position: XYZ,
      rotation: XYZ = [0, 0, 0],
    ) {
      let map = surfaceMaps.get(file);
      if (!map) {
        map = loader.load(
          "/assets/max-parts/" + file + ".webp",
          onTextureReady,
        );
        map.colorSpace = T.SRGBColorSpace;
        surfaceMaps.set(file, map);
        textures.push(map);
      }
      const face = new T.Mesh(
        new T.PlaneGeometry(width, height),
        new T.MeshStandardMaterial({ map, roughness: 0.66, metalness: 0.12 }),
      );
      face.position.set(...position);
      face.rotation.set(...rotation);
      group.add(face);
    }
    function impeller(x: number, y: number, z: number) {
      const blade = new T.Shape();
      blade.moveTo(0.06, -0.025);
      blade.bezierCurveTo(0.13, -0.09, 0.25, -0.08, 0.282, -0.025);
      blade.quadraticCurveTo(0.245, 0.065, 0.17, 0.083);
      blade.quadraticCurveTo(0.137, 0.017, 0.06, 0.025);
      blade.closePath();
      for (let i = 0; i < 7; i++)
        shape(
          new T.ExtrudeGeometry(blade, {
            depth: 0.014,
            bevelEnabled: false,
            curveSegments: 7,
          }),
          [x, y, z],
          "#313539",
          [0, 0, (i * Math.PI * 2) / 7],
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
        const surfaces = geometries.map((g) =>
          g.index ? g.toNonIndexed() : g,
        );
        const merged = mergeGeometries(surfaces);
        surfaces.forEach((g, i) => {
          if (g !== geometries[i]) g.dispose();
        });
        const mesh = new T.Mesh(merged, materials.get(key));
        mesh.castShadow = mesh.receiveShadow = true;
        group.add(mesh);
        geometries.forEach((g) => g.dispose());
      }
      group.traverse((child) => {
        child.userData.part = id;
      });
    }
    return { box, rounded, hose, wheel, surface, impeller, lettering, finish };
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
  board.surface("board-face", 2.51, 2.54, [-0.11, 0.15, -0.509]);
  board.finish();
  const cpu = assembly("processor", [-0.63, 0.59, 0.88]);
  cpu.rounded([0.54, 0.45, 0.036], [-0.27, 0.74, -0.427], 0.012, pcb);
  cpu.rounded([0.58, 0.48, 0.023], [-0.27, 0.74, -0.396], 0.022, "#d9792b");
  cpu.rounded([0.49, 0.39, 0.045], [-0.27, 0.74, -0.366], 0.024, "#a7abb0");
  cpu.surface("cpu-lid", 0.45, 0.35, [-0.27, 0.74, -0.342]);
  for (let i = 0; i < 19; i++)
    for (let j = 0; j < 13; j++)
      cpu.box(
        [0.014, 0.015, 0.003],
        [-0.5 + i * 0.025, 0.57 + j * 0.026, -0.446],
        gold,
      );
  cpu.finish();
  const cooler = assembly("cooling", [-1.09, 1.19, 1.05]);
  for (const x of [-0.49, -0.05]) {
    for (let i = 0; i < 18; i++)
      cooler.box([0.32, 0.028, 0.55], [x, 0.46 + i * 0.035, -0.01], satin);
    for (const z of [-0.18, 0.16])
      cooler.wheel(0.038, 0.73, [x, 0.73, z], gold);
  }
  cooler.box([0.085, 0.64, 0.62], [-0.28, 0.75, -0.01], "#4b403a");
  cooler.finish();
  for (const [index, x] of [-0.96, -0.8, 0.48, 0.64].entries()) {
    const ram = assembly(
      "memory",
      [0.12 + index * 0.24, 0.77 + index * 0.07, 0.49 + index * 0.19],
      -0.42,
    );
    ram.box([0.022, 0.98, 0.22], [x, 0.72, -0.3], "#234c37");
    for (let i = 0; i < 9; i++) {
      for (const face of [-1, 1])
        ram.box(
          [0.017, 0.081, 0.13],
          [x + face * 0.019, 0.315 + i * 0.101, -0.28],
          "#292c2e",
        );
    }
    for (let i = 0; i < 40; i++)
      if (i !== 18)
        ram.box([0.024, 0.014, 0.037], [x, 0.255 + i * 0.0235, -0.405], gold);
    ram.surface(
      "rdimm-face",
      0.96,
      0.177,
      [x + 0.031, 0.72, -0.285],
      [0, Math.PI / 2, Math.PI / 2],
    );
    ram.finish();
  }
  const drive = assembly("storage", [1.04, 0.06, 1.49], -0.24);
  drive.rounded([0.72, 0.197, 0.019], [0.21, 0.055, -0.44], 0.012, "#293938");
  for (let i = 0; i < 4; i++)
    drive.box(
      [0.124, 0.142, 0.018],
      [0.018 + i * 0.145, 0.055, -0.42],
      "#252629",
    );
  for (let i = 0; i < 18; i++)
    if (i !== 4)
      drive.box(
        [0.041, 0.006, 0.023],
        [-0.147, -0.031 + i * 0.01, -0.437],
        gold,
      );
  drive.wheel(0.027, 0.02, [0.55, 0.055, -0.429], gold, [Math.PI / 2, 0, 0]);
  drive.wheel(0.017, 0.023, [0.55, 0.055, -0.426], charcoal, [
    Math.PI / 2,
    0,
    0,
  ]);
  for (let i = 0; i < 11; i++)
    drive.box(
      [0.013, 0.022, 0.012],
      [-0.094 + i * 0.049, -0.022, -0.425],
      satin,
    );
  drive.surface("nvme-face", 0.64, 0.167, [0.18, 0.055, -0.409]);
  drive.finish();
  for (const [index, y] of [-0.24, -0.82].entries()) {
    const card = assembly("graphics", [
      -0.3 - index * 0.18,
      -0.08 - index * 0.29,
      1.12 + index * 0.27,
    ]);
    card.rounded([2.33, 0.25, 0.87], [-0.12, y, 0.02], 0.035, "#27292b");
    card.rounded(
      [2.36, 0.045, 0.89],
      [-0.12, y + 0.15, 0.02],
      0.018,
      "#242728",
    );
    card.surface(
      "maxq-shroud",
      2.31,
      0.85,
      [-0.12, y + 0.174, 0.02],
      [-Math.PI / 2, 0, 0],
    );
    card.box([0.05, 0.34, 0.96], [-1.32, y, 0.02], satin);
    card.box([1.35, 0.065, 0.055], [-0.2, y - 0.16, -0.4], gold);
    for (let i = 0; i < 36; i++)
      if (i !== 8)
        card.box(
          [0.025, 0.06, 0.007],
          [-0.81 + i * 0.035, y - 0.16, -0.432],
          gold,
        );
    for (let i = 0; i < 4; i++) {
      card.box([0.009, 0.083, 0.154], [-1.35, y, -0.31 + i * 0.19], frame);
      card.box([0.011, 0.05, 0.12], [-1.356, y, -0.31 + i * 0.19], "#14181a");
    }
    for (const x of [-1.19, 0.92])
      for (const z of [-0.35, 0.38])
        card.wheel(0.023, 0.012, [x, y - 0.13, z], satin);
    card.box([0.33, 0.13, 0.035], [0.82, y, -0.438], charcoal);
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
  // A separate candidate accessory, revealed beside the exploded tower.
  const aio = assembly("aio", [4.65, 0.18, 0.08]);
  aio.rounded([2.12, 0.77, 0.15], [0, 0.55, 0], 0.045, charcoal);
  for (let i = 0; i < 60; i++)
    aio.box([0.013, 0.65, 0.022], [-0.98 + i * 0.033, 0.55, -0.084], frame);
  for (const x of [-0.68, 0, 0.68]) {
    aio.rounded([0.663, 0.663, 0.1], [x, 0.55, 0.107], 0.04, "#393d40");
    aio.wheel(0.29, 0.016, [x, 0.55, 0.168], "#151719", [Math.PI / 2, 0, 0]);
    aio.impeller(x, 0.55, 0.182);
    aio.wheel(0.083, 0.036, [x, 0.55, 0.2], charcoal, [Math.PI / 2, 0, 0]);
    for (const dx of [-0.278, 0.278])
      for (const dy of [-0.278, 0.278])
        aio.wheel(0.018, 0.012, [x + dx, 0.55 + dy, 0.165], satin, [
          Math.PI / 2,
          0,
          0,
        ]);
  }
  aio.rounded([1.68, 0.37, 0.09], [-0.19, -0.5, 0.1], 0.03, satin);
  aio.rounded([1.56, 0.16, 0.022], [-0.19, -0.43, 0.15], 0.018, frame);
  aio.box([1.35, 0.27, 0.015], [-0.19, -0.5, 0.044], "#ba865b");
  aio.box([0.034, 0.47, 0.14], [-1.04, -0.51, 0.1], satin);
  for (const dy of [0, 0.11]) {
    aio.hose(
      [
        [1.03, 0.47 + dy, 0],
        [1.38 + dy, 0.29 + dy, 0.04],
        [1.47 + dy, -0.19, 0.1],
        [1.16, -0.48 + dy, 0.1],
        [0.61, -0.56 + dy, 0.1],
      ],
      0.037,
      "#242629",
    );
    aio.wheel(0.051, 0.09, [0.66, -0.56 + dy, 0.1], frame, [0, 0, Math.PI / 2]);
  }
  aio.lettering("GPU   /   360 AIO", 0.76, [-0.25, -0.47, 0.168]);
  aio.finish();
  const psu = assembly("power", [0, -0.65, 0.15]);
  psu.box([1.55, 0.48, 1.16], [-0.62, -1.4, 0]);
  for (let i = 0; i < 18; i++)
    psu.box([0.038, 0.29, 0.025], [-1.29 + i * 0.074, -1.4, 0.586], frame);
  psu.lettering("FORGE   /   POWER", 0.69, [-0.65, -1.39, 0.608]);
  psu.finish();
  return { assemblies, textures };
}

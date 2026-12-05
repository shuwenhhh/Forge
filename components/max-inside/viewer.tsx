"use client";

import { useEffect, useRef, useState } from "react";
import { assetRoot, parts, pickingOrder, type PartId } from "./parts";
import type { createScene } from "./scene";
import styles from "./viewer.module.css";

let pickingMap: Promise<ImageData> | undefined;
function getPickingMap() {
  return (pickingMap ??= (async () => {
    const image = new Image();
    image.src = assetRoot + "picking.png";
    await image.decode();
    const buffer = document.createElement("canvas");
    buffer.width = image.naturalWidth;
    buffer.height = image.naturalHeight;
    const context = buffer.getContext("2d")!;
    context.drawImage(image, 0, 0);
    return context.getImageData(0, 0, buffer.width, buffer.height);
  })().catch((error) => {
    pickingMap = undefined;
    throw error;
  }));
}
function photoPart(map: ImageData, x: number, y: number): PartId | null {
  if (x < 0 || x >= 1 || y < 0 || y >= 1) return null;
  const i =
    (Math.floor(y * map.height) * map.width + Math.floor(x * map.width)) * 4;
  return map.data[i + 3] > 127
    ? (pickingOrder[Math.round(map.data[i] / 20) - 1] ?? null)
    : null;
}

export function MaxInside({ placement = "product" }: { placement?: "home" | "product" }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Awaited<ReturnType<typeof createScene>> | null>(null);
  const map = useRef<ImageData | null>(null);
  const returnToLive = useRef(false);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "fallback">(
    "loading",
  );
  const [selected, setSelected] = useState<PartId | null>(null);
  const [spread, setSpread] = useState(false);
  const [live, setLive] = useState(false);
  const [hover, setHover] = useState<PartId | null>(null);
  const photo = !live || state !== "ready";
  useEffect(() => {
    const el = canvas.current!;
    const controller = new AbortController();
    const fallback = () => {
      if (!controller.signal.aborted) setState("fallback");
    };
    async function load() {
      void getPickingMap()
        .then((data) => {
          map.current = data;
        })
        .catch(() => {});
      try {
        const { createScene } = await import("./scene");
        if (controller.signal.aborted) return;
        const viewer = await createScene(el, controller.signal);
        if (controller.signal.aborted) {
          viewer.dispose();
          return;
        }
        scene.current = viewer;
        setState("ready");
      } catch {
        fallback();
      }
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          void load();
        }
      },
      { rootMargin: placement === "home" ? "0px" : "400px" },
    );
    observer.observe(el);
    el.addEventListener("webglcontextlost", fallback);
    return () => {
      controller.abort();
      observer.disconnect();
      el.removeEventListener("webglcontextlost", fallback);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [placement]);
  useEffect(() => {
    scene.current?.spread(spread);
  }, [spread, state]);
  useEffect(() => {
    scene.current?.inspect(selected);
  }, [selected, state]);
  function inspect(id: PartId | null) {
    if (!selected && id) returnToLive.current = live;
    setHover(null);
    setSelected(id);
    setLive(!id && (returnToLive.current || spread));
  }
  function toggleAssembly() {
    setHover(null);
    if (spread) scene.current?.resetOverview();
    setLive(!spread);
    setSpread(!spread);
  }
  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const r = event.currentTarget.getBoundingClientRect();
    return [
      (event.clientX - r.left) / r.width,
      (event.clientY - r.top) / r.height,
    ] as const;
  }
  const part = selected && parts[selected];
  return (
    <section
      id="inside"
      className={styles.section + " boxGallery"}
      aria-label="Inside Forge Box Max"
    >
      <div className={styles.bar}>
        <strong>{part ? part.name : placement === "home" ? "3D view" : "Forge Box Max"}</strong>
        {selected ? (
          <button onClick={() => inspect(null)}>Back to tower</button>
        ) : (
          <button
            disabled={state !== "ready"}
            hidden={state === "fallback"}
            onClick={toggleAssembly}
          >
            {spread ? "Assemble" : "Explode"}
          </button>
        )}
      </div>
      <div className={styles.stage}>
        <canvas
          ref={canvas}
          className={photo ? styles.photoInput : undefined}
          tabIndex={0}
          aria-label="Forge Box Max. Select a part, drag to rotate or use the arrow keys. A component menu follows."
          onPointerDown={(e) => {
            if (!e.isPrimary) {
              if (drag.current) drag.current.moved = true;
              return;
            }
            drag.current = {
              id: e.pointerId,
              x: e.clientX,
              y: e.clientY,
              moved: false,
            };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) {
              d.moved = true;
              setHover(null);
              if (state === "ready") setLive(true);
            } else if (
              !d &&
              !selected &&
              photo &&
              map.current &&
              e.pointerType === "mouse"
            ) {
              setHover(photoPart(map.current, ...point(e)));
            }
          }}
          onPointerLeave={() => setHover(null)}
          onPointerCancel={() => {
            drag.current = null;
          }}
          onPointerUp={async (e) => {
            const d = drag.current;
            if (!d || d.id !== e.pointerId) return;
            drag.current = null;
            if (d.moved || selected || e.button !== 0) return;
            const p = point(e);
            let id = !photo ? scene.current?.hit(...p) : null;
            if (photo) {
              try {
                id = photoPart(map.current ?? (await getPickingMap()), ...p);
              } catch {
                id = scene.current?.hit(...p);
              }
            }
            if (id) inspect(id);
          }}
          onWheel={() => {
            if (state === "ready") {
              setLive(true);
              setHover(null);
            }
          }}
          onKeyDown={(e) => {
            if (e.key.startsWith("Arrow") && state === "ready") {
              e.preventDefault();
              setLive(true);
              scene.current?.orbit(e.key);
            }
          }}
          style={hover ? { cursor: "pointer" } : undefined}
        />
        {photo && (
          <img
            className={styles.poster}
            draggable={false}
            src={assetRoot + (part ? part.image : "tower") + ".webp"}
            alt={
              part
                ? part.name + " detail"
                : "Open Forge Box Max tower with two horizontal Max-Q GPUs"
            }
          />
        )}
        {hover && !selected && (
          <span className={styles.hint} aria-hidden="true">
            {parts[hover].name}
          </span>
        )}
      </div>
      <div className={styles.controls}>
        <span>
          {state === "ready"
            ? selected
              ? "Drag to rotate · Scroll to zoom"
              : "Click a part · Drag to rotate"
            : "Click a part to inspect it"}
        </span>
        <select
          aria-label="Inspect a component"
          value={selected ?? ""}
          onChange={(e) => inspect((e.target.value || null) as PartId | null)}
        >
          <option value="">All components</option>
          {pickingOrder.map((id) => (
            <option key={id} value={id}>
              {parts[id].name}
            </option>
          ))}
        </select>
      </div>
      <div aria-live="polite">
        {part && (
          <div className={styles.spec}>
            <strong>{part.value}</strong>
            <p>{part.detail}</p>
          </div>
        )}
      </div>
      <p className={styles.note}>Dual Max-Q tower · Illustrative build</p>
    </section>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { parts, type PartId } from "./parts";
import type { createScene } from "./scene";
import styles from "./viewer.module.css";

export function MaxInside() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createScene> | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "fallback">(
    "loading",
  );
  const [selected, setSelected] = useState<PartId | null>(null);
  const [spread, setSpread] = useState(100);
  useEffect(() => {
    const el = canvas.current!;
    let disposed = false;
    function fallback() {
      if (!disposed) setState("fallback");
    }
    async function load() {
      try {
        const { createScene } = await import("./scene");
        if (disposed) return;
        scene.current = createScene(el, setSelected);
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
      { rootMargin: "450px" },
    );
    observer.observe(el);
    el.addEventListener("webglcontextlost", fallback);
    return () => {
      disposed = true;
      observer.disconnect();
      el.removeEventListener("webglcontextlost", fallback);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);
  useEffect(() => {
    scene.current?.spread(spread / 100);
  }, [spread, state]);
  useEffect(() => {
    scene.current?.highlight(selected);
  }, [selected, state]);
  return (
    <section
      className={styles.section}
      id="inside"
      aria-labelledby="inside-title"
    >
      <header>
        <h2 id="inside-title">Inside Forge Box Max.</h2>
        <p>Dual RTX PRO 6000 Blackwell Max-Q · Tower concept</p>
      </header>
      <div className={styles.layout}>
        <div className={styles.viewer}>
          <div className={styles.bar}>
            <span>
              {state === "fallback"
                ? "Exterior preview"
                : "Drag to rotate. Select a part."}
            </span>
            <button
              disabled={state !== "ready"}
              onClick={() => setSpread(spread > 0 ? 0 : 100)}
            >
              {spread > 0 ? "Assemble" : "Explode"}
            </button>
          </div>
          <div className={styles.stage}>
            <canvas
              ref={canvas}
              tabIndex={state === "ready" ? 0 : -1}
              aria-label="3D tower model. Drag or use the arrow keys to rotate."
            />
            {state !== "ready" && (
              <img
                className={styles.poster}
                src="/assets/max-catalog.webp"
                alt="Forge Box Max exterior concept"
                loading="lazy"
              />
            )}
          </div>
          <div className={styles.control}>
            {state === "fallback" ? (
              <span>
                3D is unavailable in this browser. Select a specification to
                explore the build.
              </span>
            ) : (
              <label>
                Exploded view
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={spread}
                  disabled={state !== "ready"}
                  onChange={(e) => setSpread(Number(e.target.value))}
                />
                <output>{spread}%</output>
              </label>
            )}
          </div>
        </div>
        <div className={styles.parts} aria-label="Model components">
          {(Object.keys(parts) as PartId[]).map((id) => {
            const part = parts[id];
            const open = id === selected;
            return (
              <div key={id} className={styles.row}>
                <button
                  aria-expanded={open}
                  aria-controls={"inside-" + id}
                  onClick={() => setSelected(open ? null : id)}
                >
                  <span>{part.name}</span>
                  <strong>{part.value}</strong>
                  <i aria-hidden="true">{open ? "−" : "+"}</i>
                </button>
                <p id={"inside-" + id} hidden={!open}>
                  {part.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
      <p className={styles.note}>
        Illustrative component placement. Final chassis, power supply and
        thermals are validated for the quoted build.
      </p>
    </section>
  );
}

"use client";
import { useState } from "react";
import { MaxInside } from "./max-inside/viewer";
import { products } from "@/lib/site";
import styles from "@/app/home.module.css";

export function HomeModels() {
  const [model, setModel] = useState<(typeof products)[number]>(products[0]);
  return (
    <figure className={styles.product}>
      {model.id === "max" ? (
        <MaxInside />
      ) : (
        <a
          href={"/workstations/" + model.id + "/"}
          aria-label={"View Forge Box " + model.name + " specifications"}
        >
          <img
            src={"/assets/" + model.id + "-catalog.webp"}
            width={1600}
            height={640}
            fetchPriority="high"
            alt={"Forge Box " + model.name + " concept, front view"}
          />
        </a>
      )}
      <figcaption>
        <div
          role="group"
          aria-label="Choose a model to preview"
          className={styles.switcher}
        >
          {products.map((product) => (
            <button
              type="button"
              key={product.id}
              aria-pressed={model.id === product.id}
              onClick={() => setModel(product)}
            >
              {product.name}
            </button>
          ))}
        </div>
        {model.id === "max" ? (
          <a href="/workstations/max/">View Max specifications</a>
        ) : (
          <span>Enclosure concept</span>
        )}
      </figcaption>
    </figure>
  );
}

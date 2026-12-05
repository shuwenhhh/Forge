"use client";
import { useState } from "react";
import { products } from "@/lib/site";
import styles from "@/app/home.module.css";

export function HomeModels() {
  const [model, setModel] = useState<(typeof products)[number]>(products[0]);
  return (
    <figure className={styles.product}>
      <a
        href={"/workstations/" + model.id + "/"}
        aria-label={"Explore Forge Box " + model.name}
      >
        <img
          src={
            model.id === "max"
              ? "/assets/max-refined/exterior-studio.webp"
              : "/assets/pro-catalog.webp"
          }
          width={model.id === "max" ? 2400 : 1600}
          height={model.id === "max" ? 960 : 640}
          fetchPriority="high"
          alt={
            model.id === "max"
              ? "Forge Box Max with its black mesh side cover and Forge wordmark"
              : "Forge Box Pro concept, front view"
          }
        />
      </a>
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
          <a href="/workstations/max/">Explore inside Max</a>
        ) : (
          <span>Enclosure concept</span>
        )}
      </figcaption>
    </figure>
  );
}

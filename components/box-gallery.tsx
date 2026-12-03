"use client";
import { useState } from "react";
const views = [
  {
    name: "Exterior",
    file: "pro",
    alt: "Angled view of the graphite enclosure, fluted front and vented side panel",
  },
  {
    name: "Front",
    file: "pro-front",
    alt: "Front view of the ribbed panel and power button",
  },
  {
    name: "Rear",
    file: "pro-rear",
    alt: "Rear concept view showing the ventilation and connector layout",
  },
  {
    name: "On a desk",
    file: "pro-desk",
    alt: "Forge Box Pro concept beside a monitor on a desk",
  },
];
export function BoxGallery() {
  const [active, setActive] = useState(0);
  const view = views[active];
  return (
    <figure className="boxGallery">
      <a
        className="galleryPhoto"
        href="/compare/"
        aria-label="Compare the Forge Box models"
      >
        <img
          src={"/assets/" + view.file + ".webp"}
          alt={view.alt}
          width={1200}
          height={900}
          loading="lazy"
        />
      </a>
      <figcaption>
        <span className="galleryCaption">Forge Box Pro · Concept views</span>
        <div className="viewButtons" role="group" aria-label="Enclosure views">
          {views.map((v, i) => (
            <button
              key={v.file}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              {v.name}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}

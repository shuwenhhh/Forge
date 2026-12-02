"use client";
import { useState } from "react";
import { architecture } from "@/lib/site";
import { ChevronDown, Network } from "lucide-react";
export function Diagram() {
  const [active, setActive] = useState(0);
  return (
    <div className="wrap archPanel">
      <div className="flow">
        {architecture.map(([n], i) => (
          <div key={n}>
            <button aria-pressed={active === i} onClick={() => setActive(i)}>
              <span className="mono">0{i + 1}</span>
              {n}
            </button>
            {i < 7 && <ChevronDown size={16} />}
          </div>
        ))}
      </div>
      <div className="archDetail">
        <Network size={36} strokeWidth={1.3} />
        <span className="eyebrow">Layer 0{active + 1} / 08</span>
        <h2>{architecture[active][0]}</h2>
        <p>{architecture[active][1]}</p>
      </div>
    </div>
  );
}

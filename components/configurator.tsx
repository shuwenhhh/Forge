"use client";
import { useState } from "react";
import { products } from "@/lib/site";
import { Button } from "./ui/button";
export function Configurator({ id }: { id: string }) {
  const p = products.find((p) => p.id === id)!;
  const [ram, setRam] = useState<string>(p.ram[0]),
    [ssd, setSsd] = useState<string>(p.drive[0]),
    [work, setWork] = useState("Private team chat");
  const [gpuLayout, setGpuLayout] = useState("Single GPU");
  return (
    <div className="config">
      <h2>Configure your system.</h2>
      <p>
        Start a proposed build for your workload. Final component choices follow
        an engineering review.
      </p>
      <div className="fields">
        {id === "max" && (
          <label>
            GPU layout
            <select
              aria-label="GPU layout"
              value={gpuLayout}
              onChange={(e) => setGpuLayout(e.target.value)}
            >
              <option>Single GPU</option>
              <option>Dual GPU feasibility review</option>
            </select>
          </label>
        )}
        <label>
          Memory
          <select
            aria-label="Memory"
            value={ram}
            onChange={(e) => setRam(e.target.value)}
          >
            {p.ram.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Storage
          <select
            aria-label="Storage"
            value={ssd}
            onChange={(e) => setSsd(e.target.value)}
          >
            {p.drive.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Primary workload
          <select
            aria-label="Primary workload"
            value={work}
            onChange={(e) => setWork(e.target.value)}
          >
            {[
              "Private team chat",
              "Document analysis",
              "Enterprise knowledge base",
              "Custom AI agents",
            ].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="summaryLine">
        <span>Proposed build</span>
        <strong>
          Forma {p.name} · {ram} · {ssd}
          {id === "max" && " · " + gpuLayout}
        </strong>
      </div>
      <Button asChild variant="blue">
        <a
          href={
            "/contact/?" +
            new URLSearchParams({
              type: "quote",
              model: "Forma " + p.name,
              hardware: [
                p.gpu,
                ram,
                ssd,
                ...(id === "max" ? [gpuLayout] : []),
              ].join(", "),
              use: work,
            })
          }
        >
          Request a quote
        </a>
      </Button>
    </div>
  );
}

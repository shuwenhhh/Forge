"use client";
import { useState } from "react";
import { maxTowerOptions } from "@/lib/hardware";
import { products } from "@/lib/site";
import { Button } from "./ui/button";

function ConfigurationChoice({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <fieldset className="configChoice">
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={label}
              value={option}
              defaultChecked={value === option}
              onChange={() => onChange(option)}
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export function Configurator({ id, presetGpu }: { id: string; presetGpu?: string }) {
  const p = products.find((p) => p.id === id)!;
  const [ram, setRam] = useState<string>(p.ram[0]);
  const [storage, setStorage] = useState<string>(p.drive[0]);
  const [towerGpu, setTowerGpu] = useState<string>(presetGpu ?? maxTowerOptions[0]);
  const [quantity, setQuantity] = useState("1");
  return (
    <form className="boxConfig" action="/contact/" method="get">
      <input type="hidden" name="type" value="quote" />
      <input type="hidden" name="model" value={"Forge Box " + p.name} />
      <h2>Configure your Box</h2>
      <div className="gpuLine">
        <span>
          {p.id === "max"
            ? "Office tower · active GPU cooling"
            : "Included GPU"}
        </span>
        <strong>
          {p.gpu} · {p.vram} per GPU
        </strong>
      </div>
      {p.id === "max" && presetGpu && <input type="hidden" name="towerGpu" value={presetGpu} />}
      {p.id === "max" && !presetGpu && (
        <>
          <label>
            GPU configuration per tower
            <select
              name="towerGpu"
              defaultValue={maxTowerOptions[0]}
              onChange={(e) => setTowerGpu(e.target.value)}
            >
              {maxTowerOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <p className="fine">
            Wattage is per GPU. Dual Max-Q builds are quoted after chassis,
            power and thermal validation.{" "}
            <a className="rackLink" href="#rack-server">
              Request a passive GPU server
            </a>
            .
          </p>
        </>
      )}
      <ConfigurationChoice
        label="System memory"
        options={p.ram}
        value={ram}
        onChange={setRam}
      />
      <ConfigurationChoice
        label="Local storage"
        options={p.drive}
        value={storage}
        onChange={setStorage}
      />
      <div className="fields">
        <label>
          Primary workload
          <select name="use" defaultValue="Document analysis">
            {[
              "Document analysis",
              "Private team chat",
              "Enterprise knowledge base",
              "Custom AI agents",
            ].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Machines
          <input
            name="quantity"
            type="number"
            required
            min="1"
            step="1"
            defaultValue="1"
            onChange={(e) => setQuantity(e.target.value)}
          />
        </label>
      </div>
      <label>
        Deployment support
        <select name="service" defaultValue="Standard setup">
          <option>Standard setup</option>
          <option>Document onboarding &amp; team training</option>
        </select>
      </label>
      <div className="summaryLine" aria-live="polite">
        <span>Proposed build</span>
        <strong>
          {quantity} × Forge Box {p.name} · {ram} · {storage}
          {p.id === "max" && " · " + towerGpu + " per tower"}
        </strong>
      </div>
      <Button variant="blue" type="submit">
        Request a quote
      </Button>
      <p className="fine">
        Final components and services are confirmed with your quote.
      </p>
    </form>
  );
}

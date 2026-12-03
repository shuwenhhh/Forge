"use client";
import { useEffect, useState } from "react";
import { Download, Check } from "lucide-react";
import { maxRackRequirement, maxTowerOptions } from "@/lib/hardware";
import { brand, products } from "@/lib/site";
import { Button } from "./ui/button";
type Kind = "demo" | "quote" | "engineering";
const titles = {
  demo: "Book a demo",
  quote: "Request a quote",
  engineering: "Talk to an engineer",
};
export function Contact() {
  const [kind, setKind] = useState<Kind>("demo"),
    [hardware, setHardware] = useState(""),
    [use, setUse] = useState(""),
    [system, setSystem] = useState("Undecided"),
    [draft, setDraft] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const type = q.get("type");
    if (type && Object.hasOwn(titles, type)) setKind(type as Kind);
    setUse(q.get("use") || "");
    const requested = q.get("model");
    const product = products.find(
      (p) =>
        requested === "Forge Box " + p.name || requested === "Forge " + p.name,
    );
    if (product?.id === "max" && q.get("build") === "oem-4u") {
      setHardware(
        maxRackRequirement +
          " Please confirm the OEM platform, GPU count and power supplies.",
      );
    } else if (product && q.has("quantity")) {
      const towerGpu = maxTowerOptions.find(
        (option) => option === q.get("towerGpu"),
      );
      setHardware(
        [
          product.id === "max"
            ? product.gpu +
              " · office tower, active cooling · " +
              (towerGpu ?? maxTowerOptions[0]) +
              " per tower"
            : product.gpu + " · " + product.vram + " GPU memory",
          q.get("System memory"),
          q.get("Local storage"),
          q.get("quantity") + " × Forge Box " + product.name,
          q.get("service"),
        ]
          .filter(Boolean)
          .join(", "),
      );
    } else {
      setHardware(q.get("hardware") || "");
    }
    setSystem(product ? "Forge Box " + product.name : "Undecided");
  }, []);
  function download() {
    const url = URL.createObjectURL(new Blob([draft], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "forge-" + kind + "-request.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="contactPanel">
      <div className="segmented" role="group" aria-label="Request type">
        {(Object.keys(titles) as Kind[]).map((k) => (
          <button
            key={k}
            aria-pressed={kind === k}
            onClick={() => {
              setKind(k);
              setDraft("");
            }}
          >
            {titles[k]}
          </button>
        ))}
      </div>
      <h2>{titles[kind]}.</h2>
      <p>
        {kind === "quote"
          ? "Describe the system and services your team needs."
          : kind === "demo"
            ? "Choose a workstation and tell us what you would like to see."
            : "Outline your workload and the technical questions you want to discuss."}
      </p>
      <div className="notice">
        {brand.email
          ? "Prepare an email with your request."
          : "Preview form · Prepare a downloadable request. No information is sent and no meeting is booked."}
      </div>
      <form
        hidden={Boolean(draft)}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          setDraft(
            [
              brand.name + " — " + titles[kind],
              ...Array.from(data, ([k, v]) => k + ": " + v),
            ].join("\n"),
          );
        }}
      >
        <div className="fields">
          <label>
            Name
            <input name="Name" autoComplete="name" required maxLength={120} />
          </label>
          <label>
            Company
            <input
              name="Company"
              autoComplete="organization"
              required
              maxLength={160}
            />
          </label>
          <label>
            Business email
            <input type="email" name="Email" autoComplete="email" required />
          </label>
          <label>
            Industry
            <select
              aria-label="Industry"
              name="Industry"
              required
              defaultValue=""
            >
              <option disabled value="">
                Select industry
              </option>
              {[
                "Legal",
                "Financial services",
                "Healthcare",
                "Engineering & research",
                "Enterprise",
                "Other",
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Team size
            <select
              aria-label="Team size"
              required
              name="Team size"
              defaultValue=""
            >
              <option disabled value="">
                Select team size
              </option>
              {["1–5", "6–15", "16–30", "31–100", "101+"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Workstation
            <select
              aria-label="Workstation"
              name="Workstation"
              value={system}
              onChange={(e) => setSystem(e.target.value)}
            >
              {["Undecided", ...products.map((p) => "Forge Box " + p.name)].map(
                (v) => (
                  <option key={v}>{v}</option>
                ),
              )}
            </select>
          </label>
          <label className="span2">
            Intended AI use case
            <textarea
              name="Use case"
              required
              rows={3}
              maxLength={4000}
              value={use}
              onChange={(e) => setUse(e.target.value)}
            />
          </label>
          {kind === "quote" && (
            <>
              <label>
                Hardware requirements
                <input
                  name="Hardware"
                  value={hardware}
                  onChange={(e) => setHardware(e.target.value)}
                  placeholder="GPU, memory, storage"
                />
              </label>
              <label>
                Estimated budget (USD)
                <input
                  name="Budget"
                  placeholder="Budget range or to be determined"
                />
              </label>
              <label className="span2">
                Security and privacy requirements
                <textarea name="Security requirements" rows={2} />
              </label>
            </>
          )}
          {kind === "demo" && (
            <label className="span2">
              Preferred time and timezone (optional)
              <input
                name="Preferred time"
                placeholder="e.g. Tuesday afternoon, Eastern time"
              />
            </label>
          )}
        </div>
        <Button variant="blue" type="submit">
          Prepare {kind === "quote" ? "quote" : "consultation"} request
        </Button>
      </form>
      {draft && (
        <div className="success" role="status">
          <Check />
          <h3>Your request is ready.</h3>
          <p>
            Download the brief for your records or return to edit the details.
          </p>
          <div className="btns">
            <Button variant="blue" onClick={download}>
              <Download size={16} />
              Download request
            </Button>
            <button className="textLink" onClick={() => setDraft("")}>
              Edit details
            </button>
            {brand.email && (
              <a
                className="textLink"
                href={
                  "mailto:" +
                  brand.email +
                  "?subject=" +
                  encodeURIComponent(titles[kind]) +
                  "&body=" +
                  encodeURIComponent(draft)
                }
              >
                Open email
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

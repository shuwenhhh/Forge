import { products } from "@/lib/site";

export const metadata = {
  title: "Compare Forge Box Pro and Max",
  description:
    "Compare the proposed GPU, memory and storage configurations for the Forge Box Pro and Max private AI workstations.",
};

export default function Compare() {
  const specs = [
    ["GPU", products.map((p) => p.gpu)],
    ["Dedicated GPU memory", products.map((p) => p.vram)],
    ["System memory", products.map((p) => p.ram.join(" or "))],
    ["Local storage", products.map((p) => p.drive.join(" or "))],
    ["Typical workload", products.map((p) => p.use)],
  ] as const;

  return (
    <section className="lightSection boxCompare">
      <div className="wrap">
        <h1>Compare Pro and Max.</h1>
        <p className="compareIntro">
          Explore the proposed Forge Box configurations. Enclosure images are
          concept renders.
        </p>
        <div className="modelPair">
          {products.map((p) => (
            <article
              className="modelTile"
              key={p.id}
              aria-labelledby={"build-" + p.id}
            >
              <a
                className="catalogPhoto"
                href={"/workstations/" + p.id + "/"}
                aria-label={"View Forge Box " + p.name}
              >
                <img
                  src={"/assets/" + p.id + "-catalog.webp"}
                  width={1200}
                  height={480}
                  alt={
                    "Front view of the Forge Box " +
                    p.name +
                    " enclosure concept"
                  }
                />
              </a>
              <div className="catalogBody">
                <p className="catalogVendor">NVIDIA</p>
                <h2 id={"build-" + p.id}>Forge Box {p.name}</h2>
                <p className="catalogGpu">
                  1× {p.gpu} · {p.vram}
                </p>
                <p className="catalogUse">
                  {p.vram} VRAM for{" "}
                  {p.id === "pro"
                    ? "private team chat, document search and a shared knowledge base."
                    : "larger local models, long documents and multi-step workflows."}
                </p>
                <ul className="catalogSpecs">
                  <li>Graphics: {p.gpu}</li>
                  <li>GPU memory: {p.vram} dedicated</li>
                  <li>System memory: {p.ram.join(" or ")}</li>
                  <li>Local storage: {p.drive.join(" or ")}</li>
                  <li>Software: Forge Workspace</li>
                  <li>Deployment: On your local network</li>
                </ul>
                <a
                  className="catalogAction"
                  href={"/workstations/" + p.id + "/#configure"}
                >
                  Configure {p.name}
                </a>
              </div>
            </article>
          ))}
        </div>
        <details className="compareDetails">
          <summary>Compare specifications side by side</summary>
          <table className="boxMatrix">
            <caption className="sr-only">Proposed specifications</caption>
            <thead>
              <tr>
                <th scope="col">Hardware</th>
                {products.map((p) => (
                  <th key={p.id} scope="col">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {specs.map(([label, values]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {values.map((v, i) => (
                    <td key={products[i].id}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
    </section>
  );
}

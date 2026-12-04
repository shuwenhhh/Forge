import { products } from "@/lib/site";

import { hardwareSpecs } from "@/lib/hardware";

export const metadata = {
  title: "Compare Forge Box Pro and Max",
  description:
    "Compare the proposed GPU, memory and storage configurations for the Forge Box Pro and Max private AI workstations.",
};

export default function Compare() {
  const configurations = products.map((product) => ({
    product,
    specs: hardwareSpecs(product),
  }));
  const labels = Object.keys(configurations[0].specs) as (keyof ReturnType<
    typeof hardwareSpecs
  >)[];
  return (
    <section className="lightSection boxCompare">
      <div className="wrap">
        <h1>Compare Pro and Max.</h1>
        <p className="compareIntro">
          Reference builds for quotation. Final component selections are
          confirmed with your quote. Enclosure images are concept renders.
        </p>
        <div className="modelPair">
          {configurations.map(({ product: p, specs }) => (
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
                  {p.id === "max" ? "1–2 × " : "1 × "}
                  {p.gpu} · {p.vram} per GPU
                </p>
                <p className="catalogUse">
                  {p.vram} VRAM for{" "}
                  {p.id === "pro"
                    ? "private team chat, document search and a shared knowledge base."
                    : "larger local models, long documents and multi-step workflows."}
                </p>
                {p.id === "max" && (
                  <p className="specNote">
                    Office tower with fan-cooled GPUs. For passive Server
                    Edition cards,{" "}
                    <a
                      className="rackLink"
                      href="/workstations/max/#rack-server"
                    >
                      see the OEM 4U server configuration
                    </a>
                    .
                  </p>
                )}
                <ul className="catalogSpecs">
                  {Object.entries(specs).map(([label, value]) => (
                    <li key={label}>
                      <strong>{label}</strong> · {value}
                    </li>
                  ))}
                </ul>
                <a
                  className="catalogAction"
                  href={"/workstations/" + p.id + "/#configure"}
                >
                  Configure {p.name}
                </a>
                {p.id === "max" && (
                  <a
                    className="textLink"
                    href="/workstations/max/#inside"
                    style={{ marginTop: 12, color: "#335d61" }}
                  >
                    Explore the dual-GPU build in 3D
                  </a>
                )}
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
              {labels.map((label) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {configurations.map(({ product, specs }) => (
                    <td key={product.id}>{specs[label]}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row">Typical workload</th>
                {products.map((p) => (
                  <td key={p.id}>{p.use}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </details>
      </div>
    </section>
  );
}

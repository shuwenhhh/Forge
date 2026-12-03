import { Eyebrow } from "@/components/common";
import { Button } from "@/components/ui/button";
import { products } from "@/lib/site";
export const metadata = {
  title: "Compare Forge Box Pro and Max",
  description:
    "Compare GPUs, dedicated GPU memory, system memory and storage for the two Forge Box workstations.",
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
    <section className="lightSection section boxCompare">
      <div className="wrap">
        <Eyebrow>Forge Box</Eyebrow>
        <h1>Compare Pro and Max.</h1>
        <p className="lead">
          Two single-GPU systems for local AI. Choose the GPU memory your
          workload needs, then review the proposed build.
        </p>
        <div className="modelPair">
          {products.map((p) => (
            <article className="modelTile" key={p.id}>
              <a
                href={"/workstations/" + p.id + "/"}
                aria-label={"View Forge Box " + p.name}
              >
                <img
                  src={"/assets/" + p.id + ".webp"}
                  alt={"Forge Box " + p.name + " enclosure concept"}
                />
              </a>
              <div>
                <h2>Forge Box {p.name}</h2>
                <p>{p.subtitle}</p>
                <Button asChild variant="blue">
                  <a href={"/workstations/" + p.id + "/"}>Configure {p.name}</a>
                </Button>
              </div>
            </article>
          ))}
        </div>
        <table className="boxMatrix">
          <caption>Proposed specifications</caption>
          <thead>
            <tr>
              <th scope="col">Hardware</th>
              {products.map((p) => (
                <th scope="col" key={p.id}>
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
        <p className="fine">
          Enclosures are concept designs. Final components are confirmed with
          your quote.
        </p>
      </div>
    </section>
  );
}

import { products } from "@/lib/site";
import { Eyebrow, FinalCTA } from "@/components/common";
import { Configurator } from "@/components/configurator";
import { Button } from "@/components/ui/button";
export const generateStaticParams = () => products.map((p) => ({ id: p.id }));
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return {
    title: "Forge " + products.find((p) => p.id === id)?.name + " Workstation",
  };
}
export default async function Product({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    p = products.find((v) => v.id === id)!;
  return (
    <>
      <section className="lightSection section">
        <div className="wrap detailHero">
          <div>
            <Eyebrow>
              {p.label} / {p.code}
            </Eyebrow>
            <h1>
              Forge {p.name}
              <span className="blueDot">.</span>
            </h1>
            <p className="lead">{p.desc}</p>
            <div className="btns">
              <Button asChild variant="blue">
                <a href="#configure">Configure system</a>
              </Button>
              <a className="textLink" href="/compare/">
                Compare models
              </a>
            </div>
          </div>
          <img
            src={"/assets/" + p.id + ".webp"}
            alt={"Forge " + p.name + " concept"}
          />
        </div>
      </section>
      <section className="darkSection section">
        <div className="wrap split">
          <div>
            <Eyebrow>Technical profile</Eyebrow>
            <h2>Proposed specifications.</h2>
            <p className="lead">
              Team sizes are planning estimates. Throughput depends on the
              model, context length and concurrency.
            </p>
          </div>
          <dl className="specs">
            {[
              ["Compute", p.gpu],
              ["Memory", p.ram.join(" / ")],
              ["Local storage", p.drive.join(" / ")],
              ["Planning team size", p.team],
              ["Typical use", p.use],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section id="configure" className="lightSection section">
        <div className="wrap">
          <Configurator id={id} />
        </div>
      </section>
      <FinalCTA />
    </>
  );
}

import { notFound } from "next/navigation";
import { products } from "@/lib/site";
import { Eyebrow, FinalCTA } from "@/components/common";
import { Configurator } from "@/components/configurator";
import { BoxGallery } from "@/components/box-gallery";
export const generateStaticParams = () => products.map((p) => ({ id: p.id }));
type Props = { params: Promise<{ id: string }> };
async function getProduct({ params }: Props) {
  const { id } = await params;
  return products.find((p) => p.id === id) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await getProduct(props);
  return { title: "Forge Box " + p.name + " Workstation", description: p.desc };
}
export default async function Product(props: Props) {
  const p = await getProduct(props);
  return (
    <>
      <section className="lightSection section boxProduct">
        <div className="wrap">
          <a className="textLink" href="/compare/">
            Compare Pro and Max
          </a>
          <div className="productLayout">
            {p.id === "pro" ? (
              <BoxGallery />
            ) : (
              <figure className="boxGallery">
                <div className="galleryPhoto">
                  <img
                    src="/assets/max.webp"
                    width={1200}
                    height={900}
                    alt="Forge Box Max concept enclosure"
                  />
                </div>
                <figcaption className="galleryCaption">
                  Forge Box Max · Concept exterior
                </figcaption>
              </figure>
            )}
            <div className="productProfile">
              <h2 className="specTitle">Technical profile</h2>
              <dl className="specs productSpecs">
                {[
                  ["GPU", p.gpu],
                  ["Dedicated GPU memory", p.vram],
                  ["System memory", p.ram.join(" or ")],
                  ["Local storage", p.drive.join(" or ")],
                  ["Typical workload", p.use],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div id="configure">
              <Eyebrow>{p.label}</Eyebrow>
              <h1>Forge Box {p.name}.</h1>
              <p className="lead">{p.desc}</p>
              <Configurator id={p.id} />
            </div>
          </div>
        </div>
      </section>
      <FinalCTA />
    </>
  );
}

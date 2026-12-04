import { platforms, hardwareSpecs, maxRackRequirement } from "@/lib/hardware";
import { MaxInside } from "@/components/max-inside/viewer";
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
                  Forge Box Max · Office tower concept
                  <a className="textLink" href="#inside">
                    Explore the dual-GPU build in 3D
                  </a>
                </figcaption>
              </figure>
            )}
            <div className="productProfile">
              <h2 id="specifications" className="specTitle">
                Technical specifications
              </h2>
              <p className="specNote">
                {p.id === "max"
                  ? "Office tower reference build."
                  : "Proposed reference build."}{" "}
                Final components are confirmed with your quote.
              </p>
              <dl className="specs productSpecs">
                {Object.entries({
                  ...hardwareSpecs(p),
                  "Typical workload": p.use,
                }).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="componentSources">
                <a href={platforms[p.id].boardUrl}>
                  ASUS motherboard specifications
                </a>
                <a href={platforms[p.id].gpuUrl}>NVIDIA GPU specifications</a>
              </p>
            </div>
            <div id="configure">
              <Eyebrow>{p.label}</Eyebrow>
              <h1>Forge Box {p.name}.</h1>
              <p className="lead">{p.desc}</p>
              <a className="textLink" href="#specifications">
                View technical specifications
              </a>
              <Configurator id={p.id} />
              {p.id === "max" && (
                <section id="rack-server" className="rackInquiry">
                  <h2>4U rack server</h2>
                  <p>
                    {maxRackRequirement} The chassis fans drive air through the
                    GPU heatsink. Forge specifies the complete OEM cooling
                    assembly for this build.
                  </p>
                  <p>
                    The quote identifies the server model, supported GPU count
                    and power supplies.
                  </p>
                  <a
                    className="textLink"
                    href="/contact/?type=quote&model=Forge+Box+Max&build=oem-4u"
                  >
                    Request a 4U server quote
                  </a>
                </section>
              )}
            </div>
          </div>
          {p.id === "max" && <MaxInside />}
        </div>
      </section>
      <FinalCTA />
    </>
  );
}

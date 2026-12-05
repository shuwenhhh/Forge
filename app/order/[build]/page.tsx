import { notFound } from "next/navigation";
import { builds, buildTime } from "@/lib/order";
import { Configurator } from "@/components/configurator";
import styles from "../order.module.css";

export const generateStaticParams = () => builds.map(b => ({ build: b.slug }));
type Props = { params: Promise<{ build: string }> };
async function selected({ params }: Props) {
  const { build } = await params;
  return builds.find(b => b.slug === build) ?? notFound();
}
export async function generateMetadata(p: Props) { return {title: "Configure "+(await selected(p)).name}; }
export default async function Build(p: Props) {
  const b = await selected(p);
  return <section className={styles.page+" lightSection"}>
    <a className={styles.link} href="/order/">← All computers</a>
    <div className={styles.detail}>
      <header>
        <h1>{b.name}</h1><p>{b.count} × {b.gpu}</p>
        <p>{b.count === 2 ? "96 GB per GPU · 192 GB total" : b.memory+" GPU memory"}</p>
        <img className={styles.thumbnail} src={b.image} alt={b.name+" enclosure concept"} width={2400} height={960} />
        <a className={styles.link} href={"/workstations/"+b.product.id+"/"}>Explore the workstation</a>
      </header>
      <div><p className={styles.time}>{buildTime}</p><Configurator id={b.product.id} presetGpu={b.towerGpu}/></div>
    </div>
  </section>;
}

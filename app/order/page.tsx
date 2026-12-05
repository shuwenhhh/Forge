import { builds, buildTime } from "@/lib/order";
import styles from "./order.module.css";

export const metadata = { title: "Order a Forge Box" };

export default function Order() {
  return (
    <section className={styles.page}>
      <header><p className={styles.kicker}>FORGE BOX</p>
        <h1>Choose your computer.</h1><p>{buildTime}</p></header>
      <div className={styles.grid}>
        {builds.map(b => <article className={styles.card} key={b.slug}>
          <img className={styles.thumbnail} src={b.image} alt="" width={2400} height={960} />
          <h2>{b.name}</h2>
          <p className={styles.memory}>{b.memory} <small>{b.count === 2 ? "total GPU memory" : "GPU memory"}</small></p>
          <p className={styles.gpu}>{b.count} × {b.gpu}</p>
          <a className={styles.select} href={"/order/"+b.slug+"/"} aria-label={"Configure "+b.name}>Configure <span aria-hidden="true">→</span></a>
        </article>)}
      </div>
      <a className={styles.link} href="/compare/">Compare full specifications</a>
    </section>
  );
}

import { ArrowUpRight } from "lucide-react";
import { HomeEnclosure } from "@/components/home-models";
import { HomeReveal } from "@/components/home-reveal";
import { buildTime } from "@/lib/order";
import styles from "./home.module.css";

export default function Home() {
  return (
    <div className={styles.home}>
      <section
        id="workstations"
        aria-labelledby="box-title"
        className={styles.hero}
      >
        <div className={styles.intro}>
          <h1 id="box-title">Private AI for your team.</h1>
          <p>Run models and work with your company’s documents on one computer, in your office.</p>
          <div className={styles.actions}>
            <a className={styles.secondary} href="#inside-max">Look inside</a>
            <a className={styles.primary} href="/order/">Order</a>
          </div>
          <p className={styles.leadTime}>{buildTime}</p>
        </div>
        <HomeEnclosure />
      </section>
      <HomeReveal />
      <section className={styles.workspace} aria-labelledby="workspace-title">
        <div>
          <h2 id="workspace-title">Your team’s AI workspace.</h2>
          <p>
            Chat with local models and search your company documents on your own
            network.
          </p>
          <a href="/platform/">
            Explore the workspace <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}

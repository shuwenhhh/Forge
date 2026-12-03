import { ArrowUpRight } from "lucide-react";
import { HomeModels } from "@/components/home-models";
import styles from "./home.module.css";

export default function Home() {
  return (
    <div className={styles.home}>
      <section
        id="workstations"
        aria-labelledby="box-title"
        className={styles.hero}
      >
        <h1 id="box-title">Forge Box</h1>
        <p>A private AI workstation for your team.</p>
        <a className={styles.primary} href="/compare/">
          Compare Pro and Max
        </a>
        <HomeModels />
      </section>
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

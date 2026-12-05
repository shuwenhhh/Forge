import { ArrowUpRight } from "lucide-react";
import { HomeReveal } from "@/components/home-reveal";
import styles from "./home.module.css";

export default function Home() {
  return (
    <div className={styles.home}>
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

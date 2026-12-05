import styles from "@/app/home.module.css";

export function HomeEnclosure() {
  return (
    <figure className={styles.product}>
      <a href="/workstations/max/" aria-label="Explore the Forge Box enclosure">
        <img src="/assets/max-refined/closed-tower.webp" width={1192} height={960}
          fetchPriority="high" alt="Closed graphite Forge Box Max with the Forge wordmark on its mesh side panel" />
      </a>
    </figure>
  );
}

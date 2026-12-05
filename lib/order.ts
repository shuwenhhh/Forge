import { maxTowerOptions } from "./hardware";
import { products } from "./site";

export const buildTime = "Built to order, build time 7–10 working days";
const [pro, max] = products;
export const builds = [
  { slug: "pro", name: "Forge Box Pro", product: pro, count: 1, memory: "32 GB", gpu: pro.gpu, towerGpu: undefined, image: "/assets/pro-forge-studio.webp" },
  { slug: "max", name: "Forge Box Max", product: max, count: 1, memory: "96 GB", gpu: max.gpu + " Max-Q", towerGpu: maxTowerOptions[1], image: "/assets/max-refined/exterior-studio.webp" },
  { slug: "max-dual", name: "Forge Box Max Dual", product: max, count: 2, memory: "192 GB", gpu: max.gpu + " Max-Q", towerGpu: maxTowerOptions[2], image: "/assets/max-refined/exterior-studio.webp" },
] as const;

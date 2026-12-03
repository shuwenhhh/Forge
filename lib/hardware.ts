import type { products } from "./site";

type Workstation = (typeof products)[number];

export const platforms = {
  pro: {
    board: "ASUS ProArt X870E-CREATOR WIFI · AMD X870E, AM5",
    cpu: "AMD Ryzen 9 9950X · 16 cores / 32 threads",
    memory: "DDR5 UDIMM · 2 × 64 GB",
    gpuMemory: "GDDR7",
    sockets: "4 × M.2 sockets on the motherboard",
    boardUrl:
      "https://www.asus.com/us/motherboards-components/motherboards/proart/proart-x870e-creator-wifi/techspec/",
    gpuUrl:
      "https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/",
  },
  max: {
    board: "ASUS Pro WS TRX50-SAGE WIFI · AMD TRX50, sTR5",
    cpu: "AMD Ryzen Threadripper 7960X · 24 cores / 48 threads",
    memory: "DDR5 ECC RDIMM · 4 × 32 GB or 4 × 64 GB",
    gpuMemory: "GDDR7 with ECC",
    sockets: "3 × M.2 sockets on the motherboard",
    boardUrl:
      "https://www.asus.com/us/motherboards-components/motherboards/pro-ws/pro-ws-trx50-sage-wifi/techspec/",
    gpuUrl:
      "https://www.nvidia.com/en-us/products/workstations/professional-desktop-gpus/rtx-pro-6000-family/",
  },
} as const;

export const maxTowerOptions = [
  "1 × Workstation Edition · 600 W · 96 GB",
  "1 × Max-Q Workstation Edition · 300 W · 96 GB",
  "2 × Max-Q Workstation Edition · 300 W per GPU · 192 GB total",
] as const;

export const maxRackRequirement =
  "Passive RTX PRO 6000 Blackwell Server Edition in a GPU-qualified OEM 4U server with the factory GPU air duct and fan system.";

export function hardwareSpecs(p: Workstation) {
  const platform = platforms[p.id];
  return {
    Motherboard: platform.board,
    Processor: platform.cpu,
    "System memory":
      p.ram.map((size) => size.replace(" RAM", "")).join(" or ") +
      " · " +
      platform.memory,
    "GPU / PCIe":
      p.id === "max"
        ? "PCIe 5.0 ×16 · 1 × Workstation Edition or 1–2 × Max-Q Workstation Edition"
        : "1 × " + p.gpu + " in the primary PCIe 5.0 ×16 slot",
    "GPU memory":
      p.vram +
      " " +
      platform.gpuMemory +
      (p.id === "max" ? " per GPU · 192 GB total with two cards" : ""),
    "NVMe storage":
      p.drive.map((size) => size.replace(" SSD", "")).join(" or ") +
      " total · M.2 NVMe, PCIe 4.0 ×4",
    "Storage expansion": platform.sockets,
    Ethernet: "1 × 10 GbE and 1 × 2.5 GbE",
    "Operating system": "Ubuntu Server 24.04 LTS",
  };
}

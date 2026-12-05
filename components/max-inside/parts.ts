import { platforms } from "@/lib/hardware";

const gpu = {
  value: "RTX PRO 6000 Blackwell Max-Q",
  detail:
    "This actively cooled GPU runs model inference with 96 GB of GDDR7 ECC memory and a 300 W board power rating. The illustrated dual-card build has 192 GB across the two GPUs.",
  image: "01-max-q",
};

export const parts = {
  chassis: {
    name: "Chassis",
    value: "Open-side tower",
    detail:
      "The mesh front admits air to the graphics cards. The power supply and its cables occupy the lower compartment. The side panel is removed for this view.",
    image: "chassis-studio",
  },
  board: {
    name: "Motherboard",
    value: "ASUS Pro WS TRX50-SAGE WIFI",
    detail:
      "The AMD TRX50 platform connects the sTR5 processor, four memory modules, graphics cards and NVMe storage. Onboard networking includes 10 GbE and 2.5 GbE.",
    image: "02-motherboard",
  },
  processor: {
    name: "Processor",
    value: "AMD Ryzen Threadripper 7960X",
    detail:
      "24 cores and 48 threads handle data preparation and CPU workloads alongside GPU inference. The processor sits under the CPU cooling block.",
    image: "03-threadripper",
  },
  memory: {
    name: "System memory",
    value: "128 GB or 256 GB",
    detail:
      platforms.max.memory +
      ". System memory holds applications and data being prepared for the GPUs.",
    image: "04-rdimm",
  },
  storage: {
    name: "NVMe SSD",
    value: "4 TB or 8 TB total",
    detail:
      "PCIe 4.0 ×4 M.2 storage holds the operating system, local model weights and datasets. The capacity shown is the total for the configured build.",
    image: "05-nvme",
  },
  cooling: {
    name: "CPU liquid cooler",
    value: "Roof-mounted radiator",
    detail:
      "Two sleeved hoses carry coolant between the CPU block and the roof-mounted radiator. Its three fans move heat out of the case. The final cooler is confirmed with the build.",
    image: "06-cpu-loop",
  },
  graphics1: { ...gpu, name: "Upper GPU" },
  graphics2: { ...gpu, name: "Lower GPU" },
  power: {
    name: "Power supply",
    value: "Modular PSU",
    detail:
      "The power supply feeds the board, processor and both GPUs. The two GPUs together are rated at 600 W. The PSU rating is selected for the full configuration.",
    image: "07-psu",
  },
  intake: {
    name: "Front intake fans",
    value: "Two chassis fans",
    detail:
      "These fans draw air through the front mesh and across the graphics cards and motherboard. Each Max-Q card also has its own onboard fan.",
    image: "09-intake",
  },
} as const;
export type PartId = keyof typeof parts;

// The red channel of the Blender object-ID pass stores 20 times the one-based index.
export const pickingOrder: PartId[] = [
  "chassis",
  "board",
  "processor",
  "memory",
  "storage",
  "cooling",
  "graphics1",
  "graphics2",
  "power",
  "intake",
];
export const assetRoot = "/assets/max-refined/";

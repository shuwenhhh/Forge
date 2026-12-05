import { platforms } from "@/lib/hardware";

export const parts = {
  graphics: {
    name: "Graphics",
    value: "2 × RTX PRO 6000",
    detail:
      "Blackwell Max-Q Workstation Edition. Each actively cooled GPU has 96 GB of GDDR7 ECC memory and a 300 W board power rating. The pair has 192 GB across two GPUs.",
  },
  processor: {
    name: "Processor",
    value: "24 cores",
    detail:
      platforms.max.cpu + ". The finned cooler sits above the CPU socket.",
  },
  memory: {
    name: "System memory",
    value: "128 or 256 GB",
    detail: platforms.max.memory + ".",
  },
  storage: {
    name: "Local storage",
    value: "4 or 8 TB",
    detail:
      "M.2 NVMe SSD storage on PCIe 4.0 ×4. Capacity is the total for the configured system.",
  },
  board: {
    name: "Motherboard",
    value: "AMD TRX50",
    detail:
      platforms.max.board + ". Onboard networking includes 10 GbE and 2.5 GbE.",
  },
  cooling: {
    name: "Cooling",
    value: "Active air",
    detail:
      "The two Max-Q cards have onboard fans. Chassis fans provide airflow through the tower. Airflow and clearances are verified for the quoted build.",
  },
  aio: {
    name: "GPU liquid cooler",
    value: "360 mm AIO",
    detail:
      "Accessory concept with a full-cover GPU block, twin coolant hoses and a three-fan radiator. Max-Q board compatibility and radiator clearance are pending verification. The tower configuration uses air-cooled GPUs.",
  },
  power: {
    name: "Power supply",
    value: "Build-specific",
    detail:
      "The two graphics cards account for 600 W of rated board power. The final PSU is sized for the complete system and its operating headroom.",
  },
  chassis: {
    name: "Chassis",
    value: "Office tower",
    detail:
      "Side panels, front grille and lid lift away from the frame. Mechanical details illustrate a proposed layout for the actively cooled tower.",
  },
} as const;
export type PartId = keyof typeof parts;
export const partImages: Partial<Record<PartId, string>> = {
  graphics: "04-dual-maxq",
  processor: "02-processor",
  memory: "03-memory",
  storage: "05-ssd",
  board: "01-motherboard",
  aio: "06-gpu-aio",
};

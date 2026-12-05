import type { PartId } from "./parts";
type Rows = [string,string][];
const gpu:Rows = [["Memory per GPU","96 GB GDDR7 ECC"],["Board power","300 W"],["Cooling","Active Max-Q"],["Dual-card memory","192 GB total"]];
export const partSpecs:Record<PartId,Rows> = {
  graphics1:gpu,graphics2:gpu,
  board:[["Chipset","AMD TRX50"],["Socket","sTR5"],["Network","10 GbE + 2.5 GbE"]],
  processor:[["Cores / threads","24 / 48"],["Platform","AMD sTR5"]],
  memory:[["Capacity","128 or 256 GB"],["Modules","4 × 32 or 4 × 64 GB"],["Type","DDR5 ECC RDIMM"]],
  storage:[["Capacity","4 or 8 TB total"],["Format","M.2 NVMe"],["Interface","PCIe 4.0 ×4"]],
  cooling:[["Type","CPU liquid cooler"],["Radiator position","Top"],["Radiator fans","3"]],
  power:[["Type","Modular PSU"],["Rated capacity","Confirmed per build"]],
  chassis:[["Format","Office tower"],["Side panel","Removable"],["Intake","Mesh front"]],
  intake:[["Position","Front"],["Fan count","2"],["Purpose","Chassis airflow"]]
};

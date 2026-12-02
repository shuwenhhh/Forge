export const brand = {
  name: "Forma",
  descriptor: "Systems",
  email: "",
  logo: "/assets/mark.svg",
};
export const products = [
  {
    id: "lite",
    name: "Lite",
    code: "F–01",
    label: "Personal appliance",
    subtitle: "A personal workspace for private AI.",
    desc: "A compact desktop appliance for private chat, document analysis and lightweight knowledge bases.",
    gpu: "AMD unified memory",
    ram: ["128 GB unified"],
    drive: ["2 TB SSD"],
    team: "1–5 people",
    work: "Individual research",
    use: "Personal document libraries and local chat.",
    icon: "01",
  },
  {
    id: "pro",
    name: "Pro",
    code: "F–02",
    label: "Team workstation",
    subtitle: "Dedicated compute for your team.",
    desc: "A single-GPU workstation for shared inference, source-grounded answers and a team knowledge base.",
    gpu: "NVIDIA RTX 5090 · 32 GB",
    ram: ["128 GB RAM"],
    drive: ["4 TB SSD"],
    team: "5–15 people",
    work: "Shared knowledge & RAG",
    use: "Shared chat, retrieval and internal research.",
    icon: "02",
  },
  {
    id: "max",
    name: "Max",
    code: "F–03",
    label: "Enterprise workstation",
    subtitle: "More memory for larger workloads.",
    desc: "A high-memory platform for larger models, concurrent workflows and custom enterprise agents.",
    gpu: "RTX PRO 6000 Blackwell · 96 GB",
    ram: ["128 GB RAM", "256 GB RAM"],
    drive: ["4 TB SSD", "8 TB SSD"],
    team: "10–30 people",
    work: "Advanced agent workloads",
    use: "Large document collections and multi-step workflows.",
    icon: "03",
  },
] as const;
export const solutions = {
  legal: {
    name: "Legal",
    title: "Private AI for legal teams.",
    intro:
      "Work across matters, contracts and internal research while keeping sensitive case files on your network.",
    actions: [
      "Compare clauses across agreements",
      "Search an internal case library",
      "Trace a draft summary to its source",
    ],
    example: "Which supplier agreements require 60 days’ notice?",
    result:
      "Retrieve notice clauses from the approved contract library and show the source page for a lawyer to review.",
  },
  financial: {
    name: "Financial services",
    title: "Private AI for financial teams.",
    intro:
      "Turn confidential reports and research into a searchable internal resource.",
    actions: [
      "Summarize internal reporting packs",
      "Compare assumptions across reports",
      "Retrieve investment research notes",
    ],
    example: "What assumptions changed between our two forecasts?",
    result:
      "Prepare a comparison of the documented assumptions and link each difference to the underlying report.",
  },
  healthcare: {
    name: "Healthcare",
    title: "Private AI for healthcare operations.",
    intro:
      "Give administrative teams a controlled way to search internal procedures and organize operational documents.",
    actions: [
      "Search administrative policies",
      "Summarize operational documents",
      "Scope knowledge access by role",
    ],
    example: "What steps are required to onboard a new supplier?",
    result:
      "Retrieve the administrative checklist and identify the owning team. This workflow covers operational documents only.",
  },
  enterprise: {
    name: "Enterprise",
    title: "Private AI for enterprise teams.",
    intro:
      "Connect employees to internal policies, operating procedures and approved workflows.",
    actions: [
      "Search employee handbooks",
      "Find the owner of a procedure",
      "Prepare recurring operations briefs",
    ],
    example: "How do I request access to a project workspace?",
    result:
      "Return the documented request process, responsible approver and a citation to the internal access policy.",
  },
};
export type Industry = keyof typeof solutions;
export const architecture = [
  ["Enterprise users", "Employees open a browser on an approved network."],
  [
    "Local web portal",
    "A shared interface brings chat, documents and assistants together.",
  ],
  [
    "API gateway & authentication",
    "Authenticate the user and apply request-level access policies.",
  ],
  [
    "RAG engine / agent runtime",
    "Retrieve permitted sources and coordinate approved workflow steps.",
  ],
  ["Model gateway", "Route the request to the selected local model."],
  [
    "Inference backend",
    "A pluggable engine such as vLLM serves a compatible model.",
  ],
  [
    "Local language models",
    "Model weights reside on the appliance and execute in local memory.",
  ],
  [
    "GPU workstation",
    "The selected hardware supplies compute, memory and persistent storage.",
  ],
];

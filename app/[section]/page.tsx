import { Intro, FinalCTA } from "@/components/common";
import { brand } from "@/lib/site";
const pages = {
  security: {
    label: "Security architecture",
    title: "Your data stays under your control.",
    desc: "These are proposed controls for a local deployment. Available controls and validation evidence are confirmed for each system during scoping.",
    sections: [
      [
        "Local inference & storage",
        "The design keeps model execution and document storage on the workstation. External connectors and network egress are reviewed during deployment.",
      ],
      [
        "Access & permissions",
        "Planned role-based access and document-level permissions limit retrieval to material each user is allowed to read.",
      ],
      [
        "Encryption & audit logging",
        "Encryption in transit and at rest, event logging and retention policies are deployment requirements to verify during acceptance testing.",
      ],
      [
        "Network isolation",
        "Isolated network segments and optional air-gapped operation require a site-specific plan for model delivery, licenses and updates.",
      ],
      [
        "Updates & recovery",
        "Controlled updates, backup ownership, recovery targets and a restore test form part of the proposed deployment plan.",
      ],
    ],
  },
  about: {
    label: "About " + brand.name,
    title: "Private AI, made accessible.",
    desc: "Our mission is to make private AI as easy to deploy as a personal computer.",
    sections: [
      [
        "Hardware and inference",
        "Forma brings GPU infrastructure, model serving and inference optimization into a compact system for businesses.",
      ],
      [
        "Software and knowledge",
        "Our platform design connects enterprise applications, retrieval-augmented generation and multi-agent workflows around a local model runtime.",
      ],
      [
        "Security and deployment",
        "We design around the people responsible for a deployment, from the engineer maintaining the runtime to the employee looking up a company policy.",
      ],
    ],
  },
  documentation: {
    label: "Documentation",
    title: "Deployment field guide.",
    desc: "A planning guide for evaluating your first on-premises AI workstation.",
    sections: [
      [
        "1. Define a pilot",
        "Choose a small set of representative documents and questions. Decide how the team will evaluate accuracy, source citations and response time.",
      ],
      [
        "2. Size the workload",
        "Record model size, context length, expected simultaneous users and document volume. Compare these requirements with the proposed compute and memory options.",
      ],
      [
        "3. Prepare your network",
        "Identify where the device will live, who owns administration and which networks may reach the local portal. Document update and backup procedures.",
      ],
      [
        "4. Connect and verify",
        "Load a permitted sample library, assign test users and check retrieval permissions. Verify local inference, monitor resource use and repeat your pilot questions.",
      ],
    ],
  },
  privacy: {
    label: "Website information",
    title: "Preview privacy notice.",
    desc: "This notice describes how the Forma concept website handles information in its interactive previews.",
    sections: [
      [
        "Forms and requests",
        "Request forms process your entries in this browser tab. A downloadable text file is created when you select Download request. The preview has no submission endpoint.",
      ],
      [
        "Sample workspace",
        "The platform demo uses bundled sample data. Calculator inputs and demo selections are held in memory and reset when the page reloads.",
      ],
      [
        "Hosting",
        "The hosting service handles page delivery and access to the private preview. Its own privacy terms apply to those services.",
      ],
    ],
  },
  terms: {
    label: "Website information",
    title: "Preview terms of use.",
    desc: "This website presents a proposed private AI product line for evaluation.",
    sections: [
      [
        "Product information",
        "Concept images, proposed hardware configurations and estimated team sizes describe planning assumptions. A written quote and deployment agreement establish final specifications and services.",
      ],
      [
        "Interactive previews",
        "Dashboard data is illustrative. Cost calculations depend on the values entered and do not establish prices, performance or guaranteed savings.",
      ],
      [
        "Consultation requests",
        "Preparing a request creates a brief you can download. It does not place an order or reserve a meeting.",
      ],
    ],
  },
};
type Key = keyof typeof pages;
export const generateStaticParams = () =>
  Object.keys(pages).map((section) => ({ section }));
export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: Key }>;
}) {
  return { title: pages[(await params).section].title };
}
export default async function Page({
  params,
}: {
  params: Promise<{ section: Key }>;
}) {
  const { section } = await params,
    p = pages[section];
  return (
    <>
      <Intro label={p.label} title={p.title} description={p.desc} />
      <section className="lightSection section">
        <div className="wrap reading">
          {p.sections.map(([t, d]) => (
            <article key={t}>
              <h2>{t}</h2>
              <p>{d}</p>
            </article>
          ))}
          {section === "documentation" && (
            <div className="btns">
              <a className="btn blue" href="/architecture/">
                Explore architecture
              </a>
              <a className="textLink" href="/compare/">
                Compare systems
              </a>
            </div>
          )}
        </div>
      </section>
      {section !== "privacy" && section !== "terms" && <FinalCTA />}
    </>
  );
}

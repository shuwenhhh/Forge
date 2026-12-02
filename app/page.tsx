import {
  Cpu,
  ShieldCheck,
  Cable,
  Building2,
  SlidersHorizontal,
  Box,
  BookOpen,
  Layers3,
  Scale,
  Landmark,
  Hospital,
  BriefcaseBusiness,
} from "lucide-react";
import { products, solutions } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Eyebrow, FinalCTA } from "@/components/common";
import { PlatformDemo } from "@/components/platform";
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap heroLayout">
          <div className="heroCopy">
            <Eyebrow>Private AI infrastructure</Eyebrow>
            <h1>
              Private AI.
              <br />
              Built for your
              <br />
              <span>
                business<span className="blueDot">.</span>
              </span>
            </h1>
            <p>
              Run powerful models, agents, and knowledge bases on hardware you
              own. Your data stays on your network.
            </p>
            <div className="btns">
              <Button asChild variant="blue">
                <a href="#workstations">Explore workstations</a>
              </Button>
              <Button asChild variant="secondary">
                <a href="/contact/?type=demo">Book a demo</a>
              </Button>
            </div>
          </div>
          <div className="heroStage">
            <div className="blueprint" />
            <img
              className="heroMachine"
              src="/assets/hero.webp"
              fetchPriority="high"
              alt="Three-quarter view of the proposed graphite Forma Pro AI workstation"
            />
            <i className="reg regtl" />
            <i className="reg regtr" />
            <i className="reg regbl" />
            <i className="reg regbr" />
            <div className="stageCaption">
              <div className="captionBars" />
              <div>
                <strong>FORMA PRO</strong>
                <span>GPU WORKSTATION</span>
              </div>
            </div>
            <a
              className="stageLink"
              href="/workstations/pro/"
              aria-label="View Forma Pro specifications"
            >
              <span>View system</span>
              <span className="plus">+</span>
            </a>
          </div>
        </div>
      </section>
      <div className="benefitBar">
        <div className="wrap benefits">
          {[
            [Cpu, "On-premise inference"],
            [ShieldCheck, "Private by design"],
            [Cable, "Plug & play deployment"],
            [Building2, "Enterprise ready"],
          ].map(([Icon, text]) => {
            const I = Icon as typeof Cpu;
            return (
              <div key={String(text)}>
                <I size={21} strokeWidth={1.45} />
                <span>{String(text)}</span>
              </div>
            );
          })}
        </div>
      </div>
      <section id="workstations" className="lightSection lineup">
        <div className="wrap">
          <Eyebrow>Workstation lineup</Eyebrow>
          <div className="sectionHead">
            <h2>Powerful AI. Compact by design.</h2>
            <a className="compareLink" href="/compare/">
              <SlidersHorizontal size={16} />
              Compare models
            </a>
          </div>
          <div className="productGrid">
            {products.map((p) => (
              <a
                className={"productCard " + p.id}
                href={"/workstations/" + p.id + "/"}
                key={p.id}
              >
                <div className="cardImage">
                  <div className="cardId">{p.code}</div>
                  {p.id === "pro" && <span className="flagship">Flagship</span>}
                  <img
                    src={"/assets/" + p.id + ".webp"}
                    loading="lazy"
                    alt={"Forma " + p.name + " concept workstation"}
                  />
                </div>
                <div className="cardBody">
                  <div className="cardTitle">
                    <h3>Forma {p.name}</h3>
                    <span>{p.label}</span>
                  </div>
                  <p>{p.subtitle}</p>
                  <span className="textLink">Explore system</span>
                </div>
              </a>
            ))}
          </div>
          <p className="fine">
            Product concepts and proposed configurations. Final specifications
            are confirmed during consultation.
          </p>
        </div>
      </section>
      <section className="darkSection platformHome">
        <div className="wrap">
          <Eyebrow>Software platform</Eyebrow>
          <div className="sectionHead">
            <h2>Your private AI workspace.</h2>
            <a className="textLink" href="/platform/">
              Explore the platform
            </a>
          </div>
          <p className="lead">
            One local workspace for team conversations, company knowledge and
            approved agents.
          </p>
          <PlatformDemo />
        </div>
      </section>
      <section className="lightSection section">
        <div className="wrap">
          <Eyebrow>Industry solutions</Eyebrow>
          <h2>Built around how you work.</h2>
          <div className="industryGrid">
            {Object.entries(solutions).map(([slug, s], i) => {
              const I = [Scale, Landmark, Hospital, BriefcaseBusiness][i];
              return (
                <a key={slug} href={"/solutions/" + slug + "/"}>
                  <I />
                  <h3>{s.name}</h3>
                  <p>{s.actions[0]}.</p>
                  <span className="textLink">View solution</span>
                </a>
              );
            })}
          </div>
        </div>
      </section>
      <section className="darkSection section">
        <div className="wrap split">
          <div>
            <Eyebrow>Data ownership</Eyebrow>
            <h2>Your most valuable data belongs in your business.</h2>
            <p className="lead">
              Keep documents, model execution and access decisions within the
              infrastructure you manage.
            </p>
            <a href="/security/" className="textLink">
              Review the security design
            </a>
          </div>
          <div className="ruleList">
            {[
              [
                ShieldCheck,
                "Control sensitive documents",
                "Process internal material on your own network and define who can retrieve it.",
              ],
              [
                Layers3,
                "Plan infrastructure costs",
                "Compare hardware and ongoing operating costs against per-user or usage-based cloud spend.",
              ],
              [
                Box,
                "Simplify deployment",
                "Bring the appliance, runtime and software together in a preconfigured environment.",
              ],
            ].map(([I, t, d]) => {
              const Icon = I as typeof BookOpen;
              return (
                <div key={String(t)}>
                  <Icon />
                  <section>
                    <h3>{String(t)}</h3>
                    <p>{String(d)}</p>
                  </section>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <section className="lightSection section">
        <div className="wrap">
          <Eyebrow>Deployment</Eyebrow>
          <h2>From unboxing to private AI.</h2>
          <div className="steps">
            {[
              [
                "Choose your workstation",
                "Match memory and compute to your models, documents and team.",
              ],
              [
                "Prepare the environment",
                "Configure hardware, GPU runtime, inference engine and software.",
              ],
              [
                "Connect your business",
                "Add internal documents, invite users and establish access policies.",
              ],
              [
                "Start using private AI",
                "Open the local portal and run approved workflows from a browser.",
              ],
            ].map(([t, d], i) => (
              <div key={t}>
                <span className="mono">0{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="darkSection section">
        <div className="wrap split">
          <div>
            <Eyebrow>FAQ</Eyebrow>
            <h2>Common questions.</h2>
          </div>
          <div className="faq">
            {[
              [
                "Does the workstation need a cloud AI account?",
                "The proposed local deployment runs models on your workstation. Optional external integrations can be reviewed separately.",
              ],
              [
                "Which system fits my team?",
                "Start with model memory, context length and concurrent requests. The product comparison shows planning assumptions, and a pilot verifies the fit.",
              ],
              [
                "Can we use our own documents?",
                "The proposed knowledge base indexes approved internal files and uses retrieval to ground responses in source passages.",
              ],
              [
                "How is pricing determined?",
                "A quote covers the selected workstation, annual software, onboarding and any custom integrations.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <FinalCTA />
    </>
  );
}

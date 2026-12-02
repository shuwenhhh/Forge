import { Calculator } from "@/components/calculator";
import { Intro, Eyebrow, FinalCTA } from "@/components/common";
export const metadata = { title: "Pricing and Ownership Calculator" };
export default function Page() {
  return (
    <>
      <Intro
        label="Pricing & services"
        title="Plan the cost of private AI."
        description="A tailored quote combines a one-time workstation purchase with annual software, onboarding and ongoing support."
      />
      <section className="lightSection section">
        <div className="wrap">
          <Eyebrow>Cost calculator</Eyebrow>
          <h2>Compare ownership costs.</h2>
          <Calculator />
        </div>
      </section>
      <div className="wrap section">
        <Eyebrow>Service options</Eyebrow>
        <h2>Shape your deployment.</h2>
        <div className="threeCols">
          {[
            [
              "Workstation & software",
              "Select the appliance and annual software license, with hardware upgrade options.",
            ],
            [
              "Implementation",
              "Scope installation, onboarding, custom RAG development, agents and enterprise integrations.",
            ],
            [
              "Ongoing support",
              "Define technical support, maintenance, backup procedures and update schedules.",
            ],
          ].map(([t, d]) => (
            <article key={t}>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <a className="btn blue" href="/contact/?type=quote">
          Request a quote
        </a>
      </div>
      <FinalCTA />
    </>
  );
}

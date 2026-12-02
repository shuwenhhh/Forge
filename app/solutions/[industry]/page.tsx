import { solutions, type Industry } from "@/lib/site";
import { Intro, Eyebrow, FinalCTA } from "@/components/common";
export const generateStaticParams = () =>
  Object.keys(solutions).map((industry) => ({ industry }));
export async function generateMetadata({
  params,
}: {
  params: Promise<{ industry: Industry }>;
}) {
  return { title: solutions[(await params).industry].name + " Solutions" };
}
export default async function Solution({
  params,
}: {
  params: Promise<{ industry: Industry }>;
}) {
  const s = solutions[(await params).industry];
  return (
    <>
      <Intro label="Industry solutions" title={s.title} description={s.intro} />
      <section className="lightSection section">
        <div className="wrap split">
          <div>
            <Eyebrow>Use cases</Eyebrow>
            <h2>Where it fits.</h2>
            <ul className="cleanList">
              {s.actions.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
          <div className="example">
            <Eyebrow>Illustrative workflow</Eyebrow>
            <h3>“{s.example}”</h3>
            <p>{s.result}</p>
            <a className="textLink" href="/platform/">
              See the platform demo
            </a>
          </div>
        </div>
      </section>
      <FinalCTA />
    </>
  );
}

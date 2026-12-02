import { Button } from "./ui/button";
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="eyebrow">
      <span />
      {children}
    </div>
  );
}
export function Intro({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <div className="wrap innerIntro">
      <Eyebrow>{label}</Eyebrow>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
export function FinalCTA() {
  return (
    <section className="closing">
      <div className="wrap">
        <Eyebrow>Start a conversation</Eyebrow>
        <h2>
          Bring AI home to your business<span className="blueDot">.</span>
        </h2>
        <p>
          Own your infrastructure. Control your data. Build AI around your
          business.
        </p>
        <div className="btns">
          <Button asChild variant="blue">
            <a href="/contact/?type=demo">Book a demo</a>
          </Button>
          <Button asChild variant="secondary">
            <a href="/contact/?type=engineering">Talk to an engineer</a>
          </Button>
        </div>
      </div>
    </section>
  );
}

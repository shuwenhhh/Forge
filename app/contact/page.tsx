import { Contact } from "@/components/contact";
import { Intro } from "@/components/common";
export const metadata = { title: "Contact and Demo Requests" };
export default function Page() {
  return (
    <section className="wrap contactLayout">
      <Intro
        label="Contact"
        title="Let’s plan your private AI system."
        description="Start with your team, your documents and the workloads you want to bring in-house."
      />
      <Contact />
    </section>
  );
}

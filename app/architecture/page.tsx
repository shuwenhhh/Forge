import { Intro, FinalCTA } from "@/components/common";
import { Diagram } from "@/components/architecture";
export const metadata = { title: "Technical Architecture" };
export default function Page() {
  return (
    <>
      <Intro
        label="Proposed architecture"
        title="Built on modern AI infrastructure."
        description="Follow a request from the employee’s browser to local inference. Select a layer to see its role in the proposed stack."
      />
      <Diagram />
      <div className="wrap bottom">
        <h3>Supporting infrastructure</h3>
        <p className="lead">
          The proposed core runs within the customer’s infrastructure. A model
          gateway keeps inference engines interchangeable so compatible
          open-weight models can be served locally with vLLM or another
          supported backend.
        </p>
        <div className="threeCols">
          {[
            [
              "Runtime",
              "Ubuntu and Docker Compose host the services. NVIDIA CUDA or supported AMD ROCm configurations provide acceleration.",
            ],
            [
              "Applications and agents",
              "FastAPI handles application requests. LangGraph coordinates approved workflows, and MCP connects explicitly enabled tools.",
            ],
            [
              "Knowledge and operations",
              "Qdrant indexes embeddings, PostgreSQL stores application records, and source files remain in local document storage. Prometheus and Grafana provide operational metrics.",
            ],
          ].map(([title, body]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </div>
      <FinalCTA />
    </>
  );
}

import { Intro } from "@/components/common";
import { products } from "@/lib/site";
export const metadata = { title: "Compare Workstations" };
export default function Compare() {
  return (
    <>
      <Intro
        label="Workstation lineup"
        title="Compare workstations."
        description="Choose a starting point for your private AI deployment. All configurations and team sizes are proposed planning targets."
      />
      <section className="wrap bottom">
        <div className="tableWrap">
          <table>
            <caption className="sr-only">
              Proposed workstation comparison
            </caption>
            <thead>
              <tr>
                <th>System</th>
                {products.map((p) => (
                  <th key={p.id}>
                    <img src={"/assets/" + p.id + ".webp"} alt="" />
                    Forge {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                "Compute",
                "System memory",
                "Storage",
                "Team size",
                "Primary workload",
              ].map((l, i) => (
                <tr key={l}>
                  <th>{l}</th>
                  {products.map((p) => (
                    <td key={p.id}>
                      {
                        [
                          p.gpu,
                          p.ram.join(" / "),
                          p.drive.join(" / "),
                          p.team,
                          p.work,
                        ][i]
                      }
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th>Configuration</th>
                {products.map((p) => (
                  <td key={p.id}>
                    <a
                      className="textLink"
                      href={"/workstations/" + p.id + "/#configure"}
                    >
                      Configure {p.name}
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

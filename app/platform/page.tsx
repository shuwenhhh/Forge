import { Intro, FinalCTA } from "@/components/common";
import { PlatformDemo } from "@/components/platform";
export const metadata = { title: "Private AI Platform" };
export default function Page() {
  return (
    <>
      <Intro
        label="Software platform"
        title="Your entire private AI platform."
        description="Explore six modules designed for a shared, local workspace. The interactive preview uses sample documents and simulated device data."
      />
      <div className="wrap bottom">
        <PlatformDemo />
      </div>
      <FinalCTA />
    </>
  );
}

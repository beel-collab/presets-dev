import { StatsBand } from "@/components/presets/stats-band";
import { stats } from "./sample";

export default function StatsBandBasic() {
  return (
    <StatsBand
      title="What a year of deployments looks like"
      text="Presets puts the work of software teams online. We count every deployment, also the ones that failed."
      stats={stats}
    />
  );
}

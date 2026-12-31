import { StatsBand } from "@/components/presets/stats-band";
import { stats } from "./sample";

export default function StatsBandPlain() {
  return <StatsBand layout="plain" title="Numbers we are happy to show" text="Counted from every team that used Presets in the last twelve months." stats={stats} />;
}

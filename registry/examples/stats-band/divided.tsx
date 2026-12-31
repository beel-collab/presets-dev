import { StatsBand } from "@/components/presets/stats-band";
import { stats } from "./sample";

export default function StatsBandDivided() {
  return <StatsBand layout="divided" title="One year, four numbers" stats={stats} />;
}

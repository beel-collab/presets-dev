import { InsightCard } from "@/components/presets/insight-card";
import { sampleRows, sampleViews } from "./sample";

export default function InsightCardBasic() {
  return <InsightCard title="Support answers" period="Oct 26 to Dec 18" rows={sampleRows} views={sampleViews} units={{ count: "messages", amount: "minutes" }} />;
}

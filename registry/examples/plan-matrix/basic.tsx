import { PlanMatrix } from "@/components/presets/plan-matrix";
import { groups, plans } from "./sample";

export default function PlanMatrixBasic() {
  return <PlanMatrix label="Plans" plans={plans} groups={groups} highlight="Studio" highlightLabel="Most chosen" className="max-w-3xl" />;
}

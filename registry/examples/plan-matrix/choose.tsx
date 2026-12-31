import { buttonVariants } from "@/components/presets/button-variants";
import { PlanMatrix } from "@/components/presets/plan-matrix";
import { groups, plans } from "./sample";

const compared = plans.slice(1).map((plan) => ({
  ...plan,
  action: (
    <a href={`#${plan.name.toLowerCase()}`} aria-label={`Choose ${plan.name}`} className={buttonVariants({ size: "sm", variant: plan.name === "Studio" ? "default" : "secondary" })}>
      Choose
    </a>
  ),
}));

export default function PlanMatrixChoose() {
  return (
    <PlanMatrix
      label="Studio and Agency"
      plans={compared}
      highlight="Studio"
      highlightLabel="Most chosen"
      groups={groups.map((group, index) => ({
        ...group,
        closed: index > 0,
        rows: group.rows.map((row) => ({ ...row, values: row.values.slice(1) })),
      }))}
      className="max-w-2xl"
    />
  );
}

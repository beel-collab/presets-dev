import { FunnelChart } from "@/components/presets/funnel-chart";

const steps = [
  { label: "Applied", value: 214 },
  { label: "First call", value: 61 },
  { label: "Interview", value: 24 },
  { label: "Offer", value: 4 },
  { label: "Hired", value: 3 },
];

export default function FunnelChartNarrow() {
  return <FunnelChart label="Hiring for the design team" steps={steps} className="max-w-sm" />;
}

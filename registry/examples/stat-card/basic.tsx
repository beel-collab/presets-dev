import { StatCard } from "@/components/presets/stat-card";

export default function StatCardBasic() {
  return (
    <StatCard
      label="Revenue"
      value="$48,200"
      change={12.4}
      period="from last month"
      trend={[31, 34, 33, 38, 36, 41, 43, 48.2]}
      className="w-full max-w-xs"
    />
  );
}

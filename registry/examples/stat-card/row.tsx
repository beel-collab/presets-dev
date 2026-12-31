import { StatCard } from "@/components/presets/stat-card";

export default function StatCardRow() {
  return (
    <div className="@container w-full">
      <div className="grid gap-4 @xl:grid-cols-3">
        <StatCard label="New customers" value="312" change={8.1} period="from last month" />
        <StatCard label="Failed runs" value="14" change={-3.5} lessIsBetter period="from last month" />
        <StatCard label="Deployments" value="1,204" change={-2.4} period="from last month" />
      </div>
    </div>
  );
}

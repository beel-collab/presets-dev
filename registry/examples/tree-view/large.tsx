import { TreeView } from "@/components/presets/tree-view";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const years = [2026, 2025, 2024].map((year) => ({
  id: `${year}`,
  name: `${year}`,
  children: months.map((month) => ({
    id: `${year} ${month}`,
    name: month,
    children: Array.from({ length: 30 }, (_, index) => ({ id: `${year} ${month} ${index}`, name: `Invoice ${year}-${month.slice(0, 3)}-${index + 1}.pdf` })),
  })),
}));
const everything = years.flatMap((year) => [year.id, ...year.children.map(({ id }) => id)]);

export default function TreeViewLarge() {
  return (
    <div className="w-full max-w-xs overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <TreeView label="Invoices" items={years} defaultExpanded={everything} className="h-80 p-1.5" />
    </div>
  );
}

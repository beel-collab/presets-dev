import { MultiSelect } from "@/components/presets/multi-select";

function Circle({ path, dashed, className }: { path?: string; dashed?: boolean; className: string }) {
  return (
    <svg className={`size-4 shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8" strokeDasharray={dashed ? "2.5 3.8" : undefined} />
      <path d={path} />
    </svg>
  );
}

const statuses = [
  { value: "backlog", label: "Backlog", icon: <Circle dashed className="text-muted-foreground" /> },
  { value: "todo", label: "To do", icon: <Circle className="text-primary" /> },
  { value: "started", label: "In progress", icon: <Circle className="text-chart-2" path="M12 8.5v7M8.5 12h7" /> },
  { value: "done", label: "Done", icon: <Circle className="text-success" path="m8.5 12.5 2.5 2.5 4.5-5" /> },
  { value: "canceled", label: "Canceled", icon: <Circle className="text-destructive" path="m9.5 9.5 5 5M14.5 9.5l-5 5" /> },
];

export default function MultiSelectIcons() {
  return (
    <MultiSelect
      aria-label="Status"
      items={statuses}
      defaultValue={["todo", "started"]}
      placeholder="Any status"
      searchPlaceholder="Search statuses"
      className="max-w-xs"
    />
  );
}

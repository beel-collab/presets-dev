import { Avatar } from "@/components/presets/avatar";
import { type Status, StatusDot } from "@/components/presets/status-dot";

const people: { name: string; status: Status; label?: string }[] = [
  { name: "Lena Hoff", status: "online" },
  { name: "Owen Adams", status: "busy", label: "On a call" },
  { name: "Paige Nash", status: "away", label: "Back at 2 PM" },
  { name: "Import helper", status: "working", label: "Reading 14 files" },
  { name: "Sam Ortiz", status: "offline", label: "Last here on Monday" },
];

export default function StatusDotBasic() {
  return (
    <div className="w-full max-w-sm rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <h3 className="border-b px-4 py-3.5 font-semibold">Team</h3>
      <ul className="py-1.5">
        {people.map(({ name, status, label }) => (
          <li key={name} className="flex items-center gap-3 px-4 py-2.5 text-sm">
            <Avatar name={name} />
            <div className="min-w-0">
              <p className="truncate font-medium">{name}</p>
              <StatusDot status={status} label={label} className="flex text-muted-foreground" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

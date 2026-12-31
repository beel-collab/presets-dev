import { Avatar } from "@/components/presets/avatar";
import { ScrollArea } from "@/components/presets/scroll-area";

// Sample content. Replace it with your own history.
const versions = [
  ["Paige Nash", "Changed the due date to 14 January", "09:41"],
  ["Lena Hoff", "Added three screens for the new checkout", "09:12"],
  ["Owen Adams", "Renamed “Payment” to “Pay”", "08:57"],
  ["Sam Ortiz", "Restored the version from Monday morning", "Yesterday"],
  ["Lena Hoff", "Removed the old address form", "Yesterday"],
  ["Jonas Weber", "Wrote the first draft of the release notes", "Yesterday"],
  ["Paige Nash", "Moved the project to Spring launch", "Monday"],
  ["Owen Adams", "Linked 12 issues", "Monday"],
  ["Sam Ortiz", "Invited Jonas Weber", "Monday"],
  ["Lena Hoff", "Created the project", "Friday"],
];

export default function ScrollAreaHistory() {
  return (
    <div className="w-full max-w-sm rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm">
      <h3 className="border-b px-4 py-3 font-medium">
        Version history
      </h3>
      <ScrollArea label="Version history" className="h-72 rounded-b-lg">
        <ul className="py-1.5">
          {versions.map(([name, change, time]) => (
            <li key={change} className="flex items-start gap-3 px-4 py-2.5">
              <Avatar name={name} size="sm" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="flex justify-between gap-3">
                  <span className="truncate font-medium">{name}</span>
                  <span className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">{time}</span>
                </p>
                <p className="text-pretty text-muted-foreground">{change}</p>
              </div>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}

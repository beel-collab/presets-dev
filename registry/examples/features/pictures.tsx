import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { cn } from "@/lib/utils";

export function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-5", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

// Drawings of a product. For your own, real screenshots are better.
export function ListPicture() {
  const tasks = [
    { name: "Draw empty states", owner: "Mira Solberg", team: "Design", badge: "pink", isDone: true },
    { name: "Sync folders", owner: "Jonas Weber", team: "Engineering", badge: "blue", isDone: false },
    { name: "Answer 12 tickets", owner: "Anna Knight", team: "Support", badge: "orange", isDone: false },
    { name: "Write release notes", owner: "Owen Adams", team: "Design", badge: "pink", isDone: false },
  ] as const;
  return (
    <div aria-hidden="true" className="h-full rounded-2xl bg-card px-4 py-2 shadow-lg @3xl:px-5">
      {tasks.map((task) => (
        <div key={task.name} className="flex h-12 items-center gap-3 border-b whitespace-nowrap last:border-0">
          <span className={cn("grid size-5 shrink-0 place-items-center rounded-sm", task.isDone ? "bg-primary text-primary-foreground" : "border border-input")}>
            {task.isDone && <Icon path="m6 12.5 4 4 8-9" className="size-4" />}
          </span>
          <span className={cn("min-w-0 flex-1 truncate font-medium", task.isDone && "text-muted-foreground line-through")}>{task.name}</span>
          <Badge variant={task.badge} className="@max-sm:hidden">{task.team}</Badge>
          <Avatar name={task.owner} size="sm" />
        </div>
      ))}
    </div>
  );
}

export function SearchPicture() {
  const results = [
    { name: "Invoice page", kind: "File", tile: "bg-blue-soft text-blue-ink", icon: "M6 3h8l4 4v14H6zM14 3v4h4" },
    { name: "Send invoices", kind: "Task", tile: "bg-green-soft text-green-ink", icon: "m5 12.5 4.5 4.5L19 7.5" },
    { name: "“Invoice looks off”", kind: "Comment", tile: "bg-pink-soft text-pink-ink", icon: "M4 5h16v11H9l-5 4z" },
  ];
  return (
    <div aria-hidden="true" className="flex h-full flex-col gap-3">
      <div className="flex h-11 shrink-0 items-center gap-3 rounded-full bg-card px-5 shadow-md">
        <Icon path="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.3-4.3" className="text-muted-foreground" />
        <span>invo</span>
        <span className="-ml-2.5 h-4.5 w-px bg-foreground" />
      </div>
      <div className="flex flex-1 flex-col justify-evenly rounded-2xl bg-card px-3 py-2 shadow-lg">
        {results.map((result, index) => (
          <div key={result.name} className={cn("flex items-center gap-3 rounded-lg p-2", index === 0 && "bg-muted")}>
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-md", result.tile)}>
              <Icon path={result.icon} className="size-4" />
            </span>
            <span className="min-w-0 flex-1 truncate font-medium">{result.name}</span>
            <span className="pr-1 text-muted-foreground">{result.kind}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

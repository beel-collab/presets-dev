import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { cn } from "@/lib/utils";

const releases = [
  { name: "Faster search", owner: "Maya Lind", status: "Live" },
  { name: "Team folders", owner: "Jonas Weber", status: "Live" },
  { name: "New invoice page", owner: "Paige Nash", status: "In review" },
  { name: "Offline mode", owner: "Sam Ortiz", status: "Planned" },
] as const;

const badge = { Live: "green", "In review": "yellow", Planned: "secondary" } as const;

// A drawing of a product. For your own, a real screenshot is better.
export function ReleaseCard() {
  return (
    <div role="img" aria-label="A release list with four entries and their status, and a note that Faster search is live">
      <div aria-hidden="true" className="relative pb-12">
        <div className="rounded-2xl border border-foreground/5 bg-card p-5 text-sm shadow-xl @lg:p-6">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-lg font-semibold">March release</span>
            <span className="text-muted-foreground tabular-nums">2 of 4 live</span>
          </div>
          <div className="mt-3 flex gap-1.5">
            {releases.map(({ name, status }) => (
              <span key={name} className={cn("h-1.5 flex-1 rounded-full", status === "Live" ? "bg-success" : "bg-secondary")} />
            ))}
          </div>
          <div className="mt-4 divide-y">
            {releases.map((release) => (
              <div key={release.name} className="flex items-center gap-3 py-3">
                <Avatar name={release.owner} size="sm" />
                <span className="min-w-0 flex-1 truncate font-medium">{release.name}</span>
                <Badge variant={badge[release.status]}>{release.status}</Badge>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute right-4 bottom-0 flex items-center gap-3 rounded-xl border border-foreground/10 bg-popover dark:border-foreground/20 dark:bg-secondary py-3 pr-5 pl-3 text-sm shadow-lg @3xl:-right-6">
          <span className="grid size-10 place-items-center rounded-lg bg-green-soft text-green-ink">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </span>
          <span>
            <span className="block font-semibold">Faster search is live</span>
            <span className="block text-muted-foreground">Maya, 2 minutes ago</span>
          </span>
        </div>
      </div>
    </div>
  );
}

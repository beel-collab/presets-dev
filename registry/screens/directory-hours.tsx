import type { SharedDay } from "@/components/presets/directory-time";
import { wallClock, writeTime } from "@/components/presets/directory-time";
import { cn } from "@/lib/utils";

interface DirectoryHoursProps {
  shared: SharedDay;
  /** The time zone of the person who looks. */
  zone: string;
  now: number;
  locale: string;
  name: string;
}

/** Two working days on one line of time. The hours both share are green. */
export function DirectoryHours({ shared, zone, now, locale, name }: DirectoryHoursProps) {
  const { start, end } = shared;
  const at = (moment: number) => `${((moment - start) / (end - start)) * 100}%`;
  const width = ([from, to]: [number, number]) => `${((to - from) / (end - start)) * 100}%`;
  const isToday = wallClock(zone, now).date === shared.date;
  const rows = [
    { label: "You", spans: shared.mine },
    { label: name, spans: shared.theirs },
  ];

  return (
    <div aria-hidden="true" className="grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
      {rows.map(({ label, spans }, row) => (
        <div key={row} className="contents">
          <span className="max-w-24 truncate">{label}</span>
          <span className="relative h-3 rounded-full bg-muted">
            {spans.map((span) => (
              <span key={span[0]} className="absolute inset-y-0 rounded-full bg-muted-foreground/35" style={{ left: at(span[0]), width: width(span) }} />
            ))}
            {shared.both.map((span) => (
              <span key={span[0]} className="absolute inset-y-0 rounded-full bg-chart-4" style={{ left: at(span[0]), width: width(span) }} />
            ))}
            {isToday && <span className={cn("absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-destructive ring-2 ring-background")} style={{ left: at(now) }} />}
          </span>
        </div>
      ))}
      <span />
      <span className="flex justify-between tabular-nums">
        {[0, 0.5, 1].map((part) => (
          <span key={part}>{writeTime(start + (end - start) * part, zone, locale)}</span>
        ))}
      </span>
    </div>
  );
}

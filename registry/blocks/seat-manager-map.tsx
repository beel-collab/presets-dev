"use client";

import { Avatar } from "@/components/presets/avatar";
import type { SeatPerson } from "@/components/presets/seat-manager-row";
import { UsageMeter } from "@/components/presets/usage-meter";
import { cn } from "@/lib/utils";

const most = 30;
const spot = "grid place-items-center rounded-full transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:scale-50 starting:opacity-0";

/** One circle for each seat, with the person who has it. The list below says the same in words. */
export function SeatMap({ holders, paid, to, locale }: { holders: SeatPerson[]; paid: number; /** How many seats there will be. */ to: number; locale: string }) {
  const count = Math.max(holders.length, paid, to);
  const invited = holders.filter(({ name }) => !name).length;
  if (count > most) {
    return (
      <UsageMeter
        label="Taken"
        limit={paid}
        // A full plan is fine here, so it does not warn before.
        near={1}
        locale={locale}
        parts={[
          { label: "Joined", value: holders.length - invited },
          { label: "Invited", value: invited },
        ]}
      />
    );
  }
  // On a phone eight fit in one line.
  const size = "size-7 text-[0.6875rem] @sm:size-9 @sm:text-xs @2xl:size-10 @2xl:text-sm";
  return (
    <ul aria-hidden="true" className="flex flex-wrap gap-1.5 @sm:gap-2">
      {Array.from({ length: count }, (_, index) => {
        const person = holders[index];
        // A person beyond the last seat has a dashed line around, and so has a seat that goes away.
        const ends = index >= to;
        if (person) {
          const title = person.name ?? person.email;
          return (
            <li key={person.id} title={title} className={cn(spot, size, "relative")}>
              <Avatar name={title} src={person.src} className={cn(size, !person.name && "border border-dashed border-current")} />
              {(ends || index >= paid) && <span className="absolute -inset-1 rounded-full border-2 border-dashed border-warning" />}
            </li>
          );
        }
        const isNew = index >= paid;
        return (
          <li key={`seat-${index}`} className={cn(spot, size, isNew ? "bg-chosen text-chosen-ink" : "border-2 border-dashed border-input text-muted-foreground", ends && "opacity-60")}>
            {(isNew || ends) && (
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d={isNew ? "M12 5v14M5 12h14" : "M6 12h12"} />
              </svg>
            )}
          </li>
        );
      })}
    </ul>
  );
}

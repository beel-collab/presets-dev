"use client";

import type { ReactNode } from "react";
import { AvatarGroup } from "@/components/presets/avatar-group";
import { StatusDot } from "@/components/presets/status-dot";
import { type SupportTeam, useAnswerTime } from "@/components/presets/support-widget-time";
import { cn } from "@/lib/utils";

export const paths = {
  back: "m15 6-6 6 6 6",
  close: "M18 6 6 18M6 6l12 12",
  next: "m9 6 6 6-6 6",
  page: "M6 4h8l4 4v12H6zM9 12h6M9 16h4",
  chat: "M5 5h14v11h-8l-4 4v-4H5z",
  search: "M4 11a7 7 0 1 0 14 0 7 7 0 0 0-14 0m12 5 4 4",
};

export function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

/** One line in a list that opens something in the panel. */
export function Row({ onClick, children, className }: { onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("flex min-h-10 pointer-coarse:min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none", className)}
    >
      {children}
    </button>
  );
}

export function Tile({ path }: { path: string }) {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-secondary text-secondary-foreground">
      <Icon path={path} />
    </span>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return <h3 className="px-3 pb-1 text-xs font-medium text-muted-foreground">{children}</h3>;
}

/** Who answers, and when. It says so as well when the team is at home. */
export function TeamLine({ team, locale, className }: { team: SupportTeam; locale: string; className?: string }) {
  const { isOpen, title, detail } = useAnswerTime(team, locale);
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <AvatarGroup label="Who answers" people={team.people} max={3} size="sm" className="@max-[20rem]:hidden" />
      <div className="min-h-8 min-w-0 flex-1 text-xs leading-4">
        {title && (
          <>
            <StatusDot status={isOpen ? "online" : "away"} label={title} className="gap-1.5 text-xs font-medium [&_svg]:size-2.5" />
            <p className="text-pretty text-muted-foreground">{detail}</p>
          </>
        )}
      </div>
    </div>
  );
}

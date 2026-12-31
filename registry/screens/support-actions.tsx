import type { ReactElement } from "react";
import { Avatar } from "@/components/presets/avatar";
import {
  DropdownMenu,
  DropdownMenuCheckbox,
  DropdownMenuContent,
  DropdownMenuItem,
  type DropdownMenuContentProps,
  DropdownMenuTrigger,
} from "@/components/presets/dropdown-menu";
import { type Channel, type Desk, snoozeChoices, writeWhen } from "@/components/presets/support-talk";
import { cn } from "@/lib/utils";

const paths = {
  email: "M3.5 6h17v12.5h-17zM4 7l8 6 8-6",
  chat: "M4 5h16v11.5h-8.5L7 20v-3.5H4z",
  phone: "M5 4h4l1.7 4.6L8.4 10a12 12 0 0 0 5.6 5.6l1.4-2.3L20 15v4a1.5 1.5 0 0 1-1.6 1.5C10.7 20 4 13.3 3.5 5.6A1.5 1.5 0 0 1 5 4z",
  snooze: "M12 21a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 8v4.8l3 1.8",
  close: "M20 6 9 17l-5-5",
  open: "M4 12a8 8 0 1 1 2.5 5.8M4 20v-4.5h4.5",
  note: "M6 10.5h12v9H6zM8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3",
  answered: "M10 7 5 12l5 5M5 12h9a5 5 0 0 1 5 5v1",
};

export type SupportIconName = keyof typeof paths;

export function SupportIcon({ name, className }: { name: SupportIconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export const channelNames: Record<Channel, string> = { email: "Email", chat: "Chat", phone: "Phone" };
export const channelTints: Record<Channel, string> = { email: "bg-blue-soft text-blue-ink", chat: "bg-green-soft text-green-ink", phone: "bg-purple-soft text-purple-ink" };

interface MenuProps extends Pick<DropdownMenuContentProps, "finalFocus" | "align" | "side"> {
  /** The button that opens it. */
  trigger: ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Who answers. Choosing the person who has it now gives it back to everyone. */
export function OwnerMenu({ desk: { me, team }, owner, onOwner, trigger, open, onOpenChange, ...props }: MenuProps & { desk: Desk; owner?: string; onOwner: (owner?: string) => void }) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className="w-52" {...props}>
        {team.map(({ name }) => (
          <DropdownMenuCheckbox key={name} closeOnClick checked={name === owner} onCheckedChange={() => onOwner(name === owner ? undefined : name)}>
            <span className="flex min-w-0 items-center gap-2.5">
              <Avatar name={name} size="sm" className="size-6 text-[0.625rem]" aria-hidden="true" />
              <span className="truncate">{name === me ? `${name} (you)` : name}</span>
            </span>
          </DropdownMenuCheckbox>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Puts a question away until later. */
export function SnoozeMenu({ now, onSnooze, trigger, open, onOpenChange, ...props }: MenuProps & { now: string; onSnooze: (until: string) => void }) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className="w-64" {...props}>
        {snoozeChoices(now).map(({ label, until }) => (
          <DropdownMenuItem key={label} className="justify-between gap-4" onClick={() => onSnooze(until)}>
            {label}
            <span className="text-xs text-muted-foreground tabular-nums">{writeWhen(until, now)}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

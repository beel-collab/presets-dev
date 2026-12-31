"use client";

import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface SeatPerson {
  id: string;
  email: string;
  /** Empty until they accept the invite. */
  name?: string;
  /** The address of the picture. */
  src?: string;
  /** The day the invite was sent, for people who are not here yet. */
  invited?: string;
  /** The owner always has a seat. */
  owner?: boolean;
  /** The person who is looking at this page. */
  you?: boolean;
  hasSeat: boolean;
}

export function SeatRow({
  person,
  until,
  problem,
  day,
  onPress,
}: {
  person: SeatPerson;
  /** The day they lose the seat, when there are more people than seats. */
  until?: string;
  problem?: string;
  day: (day: string) => string;
  /** Gives the seat, or takes it back. */
  onPress: (byKeyboard: boolean) => void;
}) {
  const { id, name, email, src, invited, owner, you, hasSeat } = person;
  const title = name ?? email;
  return (
    <div className="flex min-h-14 items-center gap-3 py-2.5 pr-4 pl-4 @max-sm:gap-2 @lg:pr-5 @lg:pl-5">
      <Avatar name={title} src={src} aria-hidden="true" className={cn(!name && "border border-dashed border-current")} />
      <div className="min-w-0 flex-1">
        <p className="flex min-w-0 flex-wrap items-center gap-x-2">
          <span title={title} className="max-w-full truncate font-semibold">
            {title}
          </span>
          {you && <Badge variant="secondary">You</Badge>}
          {until && <Badge variant="yellow" className="block max-w-full truncate">Seat until {until}</Badge>}
        </p>
        {problem ? (
          <p role="alert" className="text-destructive">
            {problem}
          </p>
        ) : (
          <p className="leading-5 wrap-anywhere text-muted-foreground">
            {name ? (
              // A long one breaks after the @, and is never cut.
              <>
                {email.slice(0, email.indexOf("@") + 1)}
                <wbr />
                {email.slice(email.indexOf("@") + 1)}
              </>
            ) : invited ? (
              `Invited ${day(invited)}`
            ) : (
              "Invited"
            )}
          </p>
        )}
      </div>
      {owner ? (
        <p className="shrink-0 text-muted-foreground">Owner</p>
      ) : (
        <Button data-seat={id} variant="secondary" size="sm" className="pointer-coarse:h-10 @max-sm:px-2.5" onClick={(event) => onPress(event.detail === 0)}>
          {hasSeat ? "Take back" : "Give a seat"}
          <span className="sr-only">
            {hasSeat ? " the seat of" : " to"} {title}
          </span>
        </Button>
      )}
    </div>
  );
}

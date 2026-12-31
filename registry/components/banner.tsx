"use client";

import { type ComponentProps, useState, useSyncExternalStore } from "react";
import { useFold } from "@/components/presets/use-fold";
import { cn } from "@/lib/utils";

export interface BannerMessage {
  id: string;
  /** One short sentence. */
  text: string;
  link?: { label: string; href: string };
  /** Shows the time that is left, and takes the message away when it is over. A date, or a string such as "2027-03-01T18:00:00Z". */
  until?: Date | string;
  /** The words before the time. */
  untilLabel?: string;
}

export interface BannerProps extends Omit<ComponentProps<"section">, "children" | "ref"> {
  /** One to about four. People page through them, they never move by themselves. */
  messages: BannerMessage[];
  open?: boolean;
  defaultOpen?: boolean;
  /** Called when people close it. Save it here, in a cookie the server can read. */
  onOpenChange?: (open: boolean) => void;
}

function everySecond(update: () => void) {
  const timer = setInterval(update, 1000);
  return () => clearInterval(timer);
}
const never = () => () => {};
const getSeconds = () => Math.floor(Date.now() / 1000);

/** Days and hours first. Seconds only show on the last day, when they matter. */
function writeTime(seconds: number) {
  const [days, hours, minutes] = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60];
  const two = (number: number) => String(number).padStart(2, "0");
  if (days) return `${days}d ${two(hours)}h`;
  return `${hours ? `${hours}h ` : ""}${two(minutes)}m ${two(seconds % 60)}s`;
}

export function Banner({ messages, open, defaultOpen = true, onOpenChange, className, ...props }: BannerProps) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const [currentId, setCurrentId] = useState<string>();
  const [said, setSaid] = useState("");
  // The server does not know the time of the reader, so the time shows once the page runs.
  const now = useSyncExternalStore<number | null>(messages.some(({ until }) => until) ? everySecond : never, getSeconds, () => null);
  const left = ({ until }: BannerMessage) => (until && now !== null ? Math.floor(new Date(until).getTime() / 1000) - now : undefined);

  const live = messages.filter((message) => (left(message) ?? 1) > 0);
  const { ref, present } = useFold<HTMLElement>((open ?? ownOpen) && live.length > 0);
  if (!present) return null;

  // While the last message folds away, it stays on screen.
  const shown = live.length ? live : messages.slice(-1);
  const current = Math.max(shown.findIndex(({ id }) => id === currentId), 0);

  function go(step: number) {
    const next = (current + step + shown.length) % shown.length;
    setCurrentId(shown[next].id);
    setSaid(`${next + 1} of ${shown.length}: ${shown[next].text}`);
  }

  return (
    <section
      ref={ref}
      data-slot="banner"
      aria-label="Announcement"
      className={cn("@container w-full bg-primary text-sm text-primary-foreground", className)}
      {...props}
    >
      <div className="flex items-start gap-1 py-1.5 pr-2 pl-4 @sm:gap-3 @2xl:grid @2xl:grid-cols-[1fr_minmax(0,auto)_1fr] @2xl:pl-2">
        {/* All messages share one place, so paging never changes the height. */}
        <ul className="grid min-w-0 flex-1 @2xl:col-start-2">
          {shown.map((message, index) => {
            const seconds = left(message);
            return (
              <li
                key={message.id}
                inert={index !== current}
                className={cn(
                  "col-start-1 row-start-1 py-1.5 leading-5 text-pretty wrap-anywhere transition-[opacity,translate,visibility] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none @2xl:text-center",
                  index !== current && "invisible opacity-0 duration-100",
                  index < current && "-translate-x-4",
                  index > current && "translate-x-4",
                )}
              >
                {/* The last two words stay together, so on a phone no word is left alone in front of the link. */}
                <span className={cn("font-medium", (message.until || message.link) && "mr-2")}>{message.text.replace(/ (\S+)$/, "\u00a0$1")}</span>
                {message.until && (
                  <span className={cn("whitespace-nowrap tabular-nums opacity-75 transition-opacity", message.link && "mr-2", seconds === undefined && "opacity-0")}>
                    {message.untilLabel ?? "Ends in"} {writeTime(Math.max(seconds ?? 86400, 0))}
                  </span>
                )}
                {message.link && (
                  <a
                    href={message.link.href}
                    className="-my-0.5 inline-block rounded-sm py-0.5 font-medium whitespace-nowrap underline decoration-current/40 underline-offset-4 outline-current transition-colors hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    {message.link.label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
        <div className="flex items-center justify-end">
          {shown.length > 1 && (
            <div role="group" aria-label="Messages" className="flex items-center @2xl:mr-2">
              <IconButton label="Previous message" path="m14 7-5 5 5 5" onClick={() => go(-1)} />
              <span aria-hidden="true" className="min-w-8 text-center text-xs tabular-nums opacity-75">
                {current + 1} / {shown.length}
              </span>
              <IconButton label="Next message" path="m10 7 5 5-5 5" onClick={() => go(1)} />
            </div>
          )}
          <IconButton
            label="Close"
            path="M17 7 7 17M7 7l10 10"
            onClick={() => {
              setOwnOpen(false);
              onOpenChange?.(false);
            }}
          />
        </div>
      </div>
      <p role="status" className="sr-only">
        {said}
      </p>
    </section>
  );
}

function IconButton({ label, path, onClick }: { label: string; path: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) opacity-75 outline-current transition-[background-color,opacity,scale] hover:bg-current/15 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-2 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  );
}

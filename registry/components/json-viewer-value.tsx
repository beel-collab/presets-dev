"use client";

import { type ReactNode, useSyncExternalStore } from "react";
import { isGroup, summarize } from "@/components/presets/json-viewer-rows";
import { cn } from "@/lib/utils";

const never = () => () => {};
/** False on the server, which does not know the time zone. */
const useIsReady = () => useSyncExternalStore(never, () => true, () => false);

interface ValueProps {
  name: string;
  value: unknown;
  isOpen: boolean;
  query: string;
  isCurrent: boolean;
  locale: string;
}

export function Value({ name, value, isOpen, query, isCurrent, locale }: ValueProps) {
  const isReady = useIsReady();
  if (isGroup(value)) return <span className="text-muted-foreground">{summarize(value, isOpen)}</span>;
  const date = isReady ? readDate(name, value) : undefined;
  const text = <Marked text={String(value)} query={query} isCurrent={isCurrent} />;
  const isLink = typeof value === "string" && /^https?:\/\/\S+$/.test(value);
  return (
    <>
      {typeof value === "string" ? (
        <span className="text-green-ink">
          {'"'}
          {isLink ? (
            <a
              href={value}
              target="_blank"
              rel="noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="rounded-xs underline decoration-current/40 underline-offset-3 outline-ring hover:decoration-current focus-visible:outline-2"
            >
              {text}
            </a>
          ) : (
            text
          )}
          {'"'}
        </span>
      ) : (
        <span className={typeof value === "number" ? "text-orange-ink" : "font-medium text-purple-ink"}>{text}</span>
      )}
      {date && (
        <span className="ps-3 font-sans text-xs whitespace-nowrap text-muted-foreground @max-lg:block @max-lg:ps-0">
          {new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date)}
        </span>
      )}
    </>
  );
}

/** Dates written as text, and numbers of seconds or milliseconds under a name such as created_at. */
function readDate(name: string, value: unknown) {
  if (typeof value === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(value)) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date;
  }
  if (typeof value !== "number" || !/(_at|At|time|Time|date|Date|created|updated|expires|expiry)$/.test(name)) return;
  if (value > 1e9 && value < 1e10) return new Date(value * 1000);
  if (value > 1e12 && value < 1e13) return new Date(value);
}

export function Marked({ text, query, isCurrent }: { text: string; query: string; isCurrent: boolean }) {
  if (!query) return text;
  const parts: ReactNode[] = [];
  const lower = text.toLowerCase();
  let from = 0;
  for (let at = lower.indexOf(query.toLowerCase()); at >= 0; at = lower.indexOf(query.toLowerCase(), from)) {
    parts.push(
      text.slice(from, at),
      <mark key={at} className={cn("rounded-xs", isCurrent ? "bg-yellow-ink text-yellow-soft" : "bg-yellow-soft text-yellow-ink")}>
        {text.slice(at, at + query.length)}
      </mark>,
    );
    from = at + query.length;
  }
  return [...parts, text.slice(from)];
}

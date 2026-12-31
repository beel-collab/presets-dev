"use client";

import { type ComponentProps, createContext, type ReactNode, use, useEffect, useRef, useState } from "react";
import { HoverCard, HoverCardTrigger } from "@/components/presets/hover-card";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export interface Source {
  url: string;
  title: string;
  /** Who publishes it. Without it the name of the website shows. */
  site?: string;
  /** The part of the source that the answer uses. Shows in the card over a mark. */
  text?: string;
}

interface SourcesValue {
  sources: Source[];
  /** The source people point at, in the text or in the list. */
  active?: number;
  setActive: (number: number | undefined) => void;
}

const SourcesContext = createContext<SourcesValue>({ sources: [], setActive: () => {} });

export interface SourcesProps {
  /** In the order of their numbers. The first is 1. */
  sources: Source[];
  /** The answer with its marks, and the list. */
  children: ReactNode;
}

/** Put it around the answer and the list, so marks and cards know each other. */
export function Sources({ sources, children }: SourcesProps) {
  const [active, setActive] = useState<number>();
  return (
    <SourcesContext value={{ sources, active, setActive }}>
      <HoverCard side="top" align="center">
        {children}
      </HoverCard>
    </SourcesContext>
  );
}

/** Pointing at a mark or a card lights up its partner. */
function usePartner(number: number) {
  const { active, setActive } = use(SourcesContext);
  const on = () => setActive(number);
  const off = () => setActive(undefined);
  return { isActive: active === number, handlers: { onPointerEnter: on, onPointerLeave: off, onFocus: on, onBlur: off } };
}

// Inline, so the line never breaks between a word and its mark.
const pill =
  "relative ms-1 rounded-full bg-chosen px-[0.4375rem] py-[0.1875rem] align-[0.1em] text-xs leading-none font-medium text-chosen-ink tabular-nums";

/** The small number in the text. It is a link to its source. */
export function SourceMark({ number }: { number: number }) {
  const { sources } = use(SourcesContext);
  const { isActive, handlers } = usePartner(number);
  const source = sources[number - 1];
  const href = source && safeUrl(source.url);

  // Marks can come before their source. The number stays the same, so nothing moves when it arrives.
  if (!source || !href) return <span className={pill}>{number}</span>;
  return (
    <HoverCardTrigger
      delay={150}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`Source ${number}: ${source.title}`}
      card={
        <>
          <span className="block truncate text-xs text-muted-foreground">{siteOf(source)}</span>
          <span className="mt-1 line-clamp-2 leading-5 font-medium">{source.title}</span>
          {source.text && <span className="mt-2 line-clamp-4 leading-5 text-muted-foreground">{source.text}</span>}
        </>
      }
      className={cn(
        pill,
        // Easier to hit than it looks.
        "rounded-full no-underline after:absolute after:-inset-1 hover:text-chosen-ink motion-reduce:transition-none",
        isActive && "bg-primary text-primary-foreground hover:text-primary-foreground",
      )}
      {...handlers}
    >
      {number}
    </HoverCardTrigger>
  );
}

/** For the renderSource prop of Markdown. */
export function renderSource(number: number) {
  return <SourceMark number={number} />;
}

export interface SourceListProps extends ComponentProps<"div"> {
  /** More sources are on their way. */
  loading?: boolean;
}

/** All sources as cards in a row. New ones slide in at the end. */
export function SourceList({ loading = false, className, ...props }: SourceListProps) {
  const { sources, active } = use(SourcesContext);
  const row = useRef<HTMLOListElement>(null);
  // Cards that were there from the start do not move.
  const [atStart] = useState(sources.length);

  // Pointing at a mark brings its card into view. Only the row scrolls, never the page.
  useEffect(() => {
    const box = row.current;
    const card = active === undefined ? null : box?.children[active - 1];
    if (!box || !(card instanceof HTMLElement) || box.matches(":hover, :focus-within")) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [left, right] = [card.offsetLeft, card.offsetLeft + card.offsetWidth - box.clientWidth];
    if (box.scrollLeft > left) box.scrollTo({ left, behavior: smooth ? "smooth" : "instant" });
    else if (box.scrollLeft < right) box.scrollTo({ left: right, behavior: smooth ? "smooth" : "instant" });
  }, [active]);

  if (!sources.length && !loading) return null;
  return (
    <div data-slot="source-list" className={cn("w-full min-w-0", className)} {...props}>
      {/* While there are more cards at the side, the last one fades out. */}
      <style href="source-list" precedence="default">
        {`@keyframes source-in { from { opacity: 0; translate: 16px 0 } }
@property --source-edge { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes source-edge { from, 90% { --source-edge: 3rem } to { --source-edge: 0px } }
[data-slot=source-list] > ol { mask-image: linear-gradient(90deg, #000 calc(100% - var(--source-edge)), transparent); animation: source-edge linear both; animation-timeline: scroll(self inline); }
[data-slot=source-list]:dir(rtl) > ol { mask-image: linear-gradient(-90deg, #000 calc(100% - var(--source-edge)), transparent); }`}
      </style>
      <ol ref={row} aria-label="Sources" className="relative -m-1 flex gap-2 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:thin]">
        {sources.map((source, index) => (
          <li
            key={`${index} ${source.url}`}
            className={cn("w-46 shrink-0", index >= atStart && "motion-safe:[animation:source-in_350ms_cubic-bezier(0.16,1,0.3,1)]")}
          >
            <SourceCard source={source} number={index + 1} />
          </li>
        ))}
        {loading && (
          <li className="grid h-22 w-46 shrink-0 place-items-center rounded-xl border border-dashed text-sm">
            <TextShimmer>Looking for sources</TextShimmer>
          </li>
        )}
      </ol>
    </div>
  );
}

function SourceCard({ source, number }: { source: Source; number: number }) {
  const { isActive, handlers } = usePartner(number);
  const href = safeUrl(source.url);
  const Tag = href ? "a" : "div";
  return (
    <Tag
      {...(href && { href, target: "_blank", rel: "noreferrer" })}
      className={cn(
        "flex h-22 flex-col justify-between rounded-xl border bg-card p-3 text-card-foreground outline-ring transition-colors focus-visible:outline-2 motion-reduce:transition-none",
        href && "hover:bg-accent",
        isActive && "border-primary",
      )}
      {...handlers}
    >
      <span className="line-clamp-2 text-sm leading-5 font-medium text-balance">{source.title}</span>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-chosen px-1 font-medium text-chosen-ink tabular-nums">{number}</span>
        <span className="min-w-0 truncate">{siteOf(source)}</span>
      </span>
    </Tag>
  );
}

/** Sources come from outside, so an address such as javascript: must not become a link. */
function safeUrl(url: string) {
  return /^https?:\/\/[^/]/i.test(url) ? url : undefined;
}

function siteOf({ site, url }: Source) {
  return site ?? url.replace(/^https?:\/\/(?:www\.)?/i, "").split(/[/?#]/, 1)[0];
}

"use client";

import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Markdown } from "@/components/presets/markdown";
import { SearchField } from "@/components/presets/search-field";
import { Skeleton } from "@/components/presets/skeleton";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export interface AiSearchBarResult {
  id: string;
  title: string;
  href: string;
  /** Where it is, such as "Prices". */
  section?: string;
}

const words = {
  label: "Search",
  placeholder: "Search or ask a question",
  answer: "Short answer",
  writing: "Reading the pages",
  results: "Results",
  searching: "Searching",
  source: "Source",
  failed: "The short answer did not arrive. The pages below may help.",
  nothing: (query: string) => `Nothing found for “${query}”. Try other words.`,
};

export interface AiSearchBarProps {
  /** Runs shortly after the last letter, and at once with Enter. */
  onSearch: (query: string) => void;
  /** The pages that fit. Leave them out while you look for them. */
  results?: AiSearchBarResult[];
  /** The answer so far, as markdown. A mark such as [1] in it is a link to the first source. */
  answer?: string;
  /** The ids of the results the answer uses. The first one is number 1. */
  sources?: string[];
  /** The answer is still on its way. */
  writing?: boolean;
  /** Says that the answer did not work. The results stay. */
  failed?: boolean;
  defaultValue?: string;
  /** How long to wait after the last letter, in milliseconds. */
  delay?: number;
  /** Your own words, such as for another language. */
  names?: Partial<typeof words>;
  className?: string;
}

export function AiSearchBar({ onSearch, results, answer = "", sources = [], writing = false, failed = false, defaultValue = "", delay = 300, names, className }: AiSearchBarProps) {
  const text = { ...words, ...names };
  const [query, setQuery] = useState(defaultValue);
  /** The source people point at, in the answer or in the results. */
  const [pointed, setPointed] = useState<number>();
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function change(next: string) {
    setQuery(next);
    clearTimeout(timer.current);
    // An empty field needs no wait.
    timer.current = setTimeout(() => onSearch(next.trim()), next.trim() ? delay : 0);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    clearTimeout(timer.current);
    if (query.trim()) onSearch(query.trim());
  }

  /** The arrow keys go from the field into the results and back. */
  function move(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || event.nativeEvent.isComposing) return;
    const stops = [...(root.current?.querySelectorAll<HTMLElement>("input, [data-result]") ?? [])];
    const at = stops.indexOf(event.target as HTMLElement);
    if (at < 0) return;
    event.preventDefault();
    stops[Math.min(Math.max(at + step, 0), stops.length - 1)].focus();
  }

  const isOpen = query.trim() !== "";
  const hasAnswer = writing || failed || answer !== "";
  const point = (number: number | undefined) => ({ onPointerEnter: () => setPointed(number), onPointerLeave: () => setPointed(undefined), onFocus: () => setPointed(number), onBlur: () => setPointed(undefined) });

  function renderSource(number: number) {
    const source = results?.find(({ id }) => id === sources[number - 1]);
    const look = cn("ms-1 rounded-full bg-chosen px-[0.4375rem] py-[0.1875rem] align-[0.1em] text-xs leading-none font-medium text-chosen-ink tabular-nums", pointed === number && "bg-primary text-primary-foreground");
    // Marks can come before their source. The number stays the same, so nothing moves when it arrives.
    if (!source) return <span className={look}>{number}</span>;
    return (
      <a href={source.href} aria-label={`${text.source} ${number}: ${source.title}`} className={cn(look, "relative no-underline outline-ring transition-colors after:absolute after:-inset-1 focus-visible:outline-2 motion-reduce:transition-none")} {...point(number)}>
        {number}
      </a>
    );
  }

  return (
    <div ref={root} data-slot="ai-search-bar" onKeyDown={move} className={cn("@container w-full overflow-hidden rounded-xl border border-transparent bg-card text-sm text-card-foreground shadow-(--shadow-box) has-[input:focus-visible]:border-foreground/40", className)}>
      <form role="search" aria-label={text.label} onSubmit={submit}>
        <SearchField
          aria-label={text.label}
          placeholder={text.placeholder}
          enterKeyHint="search"
          autoComplete="off"
          value={query}
          onValueChange={change}
          className="[&_[data-slot=button]]:right-2.5 [&_[data-slot=button]]:size-8 [&_input]:h-13 [&_input]:border-0 [&_input]:bg-transparent [&_input]:px-12 [&_input]:text-base [&_input]:shadow-none [&_input]:outline-none [&>svg]:left-4.5"
        />
      </form>
      {isOpen && (
        <div className="border-t p-2">
          {hasAnswer && (
            // As high as a usual answer from the start, so the results below stay where they are.
            <div aria-busy={writing} className={cn("mb-2 rounded-lg bg-secondary/50 px-4 py-3.5", !failed && "min-h-31")}>
              <h2 className="flex items-center gap-2 font-semibold">
                <svg viewBox="0 0 24 24" className="size-4 text-purple-ink" fill="currentColor" aria-hidden="true">
                  <path d="M10 3c.9 5.400 2.600 7.100 8 8-5.400.9-7.100 2.600-8 8-.9-5.400-2.600-7.100-8-8 5.400-.9 7.100-2.600 8-8ZM19 14c.4 2.300 1.200 3.100 3.500 3.500-2.300.4-3.100 1.200-3.500 3.500-.4-2.300-1.200-3.100-3.500-3.500 2.300-.4 3.100-1.200 3.500-3.500Z" />
                </svg>
                {writing && !answer ? <TextShimmer>{text.writing}</TextShimmer> : text.answer}
              </h2>
              {answer && <Markdown text={answer} streaming={writing} renderSource={renderSource} className="mt-1.5 text-sm leading-6" />}
              {failed && <p className="mt-1.5 text-pretty text-muted-foreground">{text.failed}</p>}
            </div>
          )}
          {!results ? (
            <div className="flex flex-col gap-1">
              {[52, 38, 61].map((width) => (
                <div key={width} className="flex h-10 items-center px-4">
                  <Skeleton className="h-4" style={{ width: `${width}%` }} />
                </div>
              ))}
            </div>
          ) : results.length === 0 ? (
            <p className="px-4 py-3 text-muted-foreground">{text.nothing(query.trim())}</p>
          ) : (
            <ul aria-label={text.results}>
              {results.map(({ id, title, href, section }) => {
                const number = sources.indexOf(id) + 1;
                return (
                  <li key={id}>
                    <a
                      href={href}
                      data-result=""
                      className={cn("flex min-h-10 items-center gap-3 rounded-lg px-4 py-2 -outline-offset-2 outline-ring transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-2 motion-reduce:transition-none", number > 0 && pointed === number && "bg-accent")}
                      {...point(number || undefined)}
                    >
                      {/* In a narrow place the group stands under the title, so the two do not read like one sentence. */}
                      <span className="flex min-w-0 flex-1 flex-col leading-5 @md:flex-row @md:items-center @md:gap-3">
                        <span className="min-w-0 flex-1 font-medium">
                          <Found text={title} query={query} />
                        </span>{" "}
                        {section && <span className="shrink-0 text-muted-foreground @max-md:text-xs">{section}</span>}
                      </span>{" "}
                      {sources.length > 0 && number === 0 && <span aria-hidden="true" className="w-5.5" />}
                      {number > 0 && (
                        <span className={cn("min-w-5.5 rounded-full bg-chosen px-[0.4375rem] text-center py-[0.1875rem] text-xs leading-none font-medium text-chosen-ink tabular-nums transition-[opacity,background-color,color] motion-reduce:transition-none starting:opacity-0", pointed === number && "bg-primary text-primary-foreground")}>
                          <span className="sr-only">{text.source}</span>{" "}
                          {number}
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
      <p role="status" className="sr-only">
        {!isOpen ? "" : !results ? text.searching : writing ? text.writing : answer ? `${text.answer}: ${answer.replace(/ ?\[\d+\]|[*#`]/g, "")}` : results.length === 0 ? text.nothing(query.trim()) : `${text.results}: ${results.length}`}
      </p>
    </div>
  );
}

/** Marks the beginnings of words that people searched for. */
function Found({ text, query }: { text: string; query: string }) {
  const parts = query.match(/[\p{L}\p{N}]{3,}/gu);
  if (!parts) return text;
  return text.split(new RegExp(`(?<![\\p{L}\\p{N}])(${parts.join("|")})`, "giu")).map((part, index) =>
    index % 2 ? (
      <mark key={index} className="rounded-[3px] bg-yellow-soft text-yellow-ink">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

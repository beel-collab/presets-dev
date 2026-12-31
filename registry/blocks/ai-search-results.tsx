"use client";

import { createContext, use } from "react";
import { Skeleton, SkeletonText } from "@/components/presets/skeleton";
import { SourceMark } from "@/components/presets/sources";
import { cn } from "@/lib/utils";

export interface SearchResult {
  id: string;
  title: string;
  url: string;
  /** Who publishes it, or where it is, such as "Handbook". */
  site?: string;
  /** The part of the page that fits the question. */
  text: string;
}

export type SearchPart =
  /** The ordinary results. Send them as soon as you have them, before the first words of the answer. */
  | { type: "results"; results: SearchResult[] }
  /** A result the answer uses. The first one is [1] in the text. */
  | { type: "source"; id: string }
  /** The next few letters of the answer, as markdown with marks such as [1]. */
  | { type: "text"; text: string }
  /** What people may want to ask next. */
  | { type: "more"; questions: string[] };

export type SearchWithAnswer = (request: { query: string; signal: AbortSignal }) => AsyncIterable<SearchPart>;

/** The source people point at, in the answer or in the results. */
export const PointedSource = createContext<{ pointed?: number; onPoint: (number: number | undefined) => void }>({ onPoint: () => {} });

function usePartner(number: number | undefined) {
  const { pointed, onPoint } = use(PointedSource);
  const on = () => onPoint(number);
  const off = () => onPoint(undefined);
  return { isPointed: number !== undefined && pointed === number, handlers: { onPointerEnter: on, onPointerLeave: off, onFocus: on, onBlur: off } };
}

/** The number in the answer. It lights up together with its result. */
function LinkedMark({ number }: { number: number }) {
  const { isPointed, handlers } = usePartner(number);
  return (
    <span className={cn(isPointed && "[&_a]:bg-primary [&_a]:text-primary-foreground")} {...handlers}>
      <SourceMark number={number} />
    </span>
  );
}

export function renderLinkedMark(number: number) {
  return <LinkedMark number={number} />;
}

export interface SearchResultsProps {
  /** Undefined while they load. */
  results?: SearchResult[];
  /** The ids of the results in the answer. The first one is number 1. */
  sources: string[];
  query: string;
}

/** The ordinary results. The ones in the answer carry its numbers. */
export function SearchResults({ results, sources, query }: SearchResultsProps) {
  if (!results)
    return (
      <div role="status" className="grid gap-6 pt-1">
        <span className="sr-only">Searching</span>
        {[70, 55, 80].map((width) => (
          <div key={width} className="grid gap-2">
            <Skeleton className="h-4" style={{ width: `${width}%` }} />
            <SkeletonText lines={2} className="text-sm" />
          </div>
        ))}
      </div>
    );
  return (
    <ol className="-mx-3 motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0">
      {results.map((result) => {
        const at = sources.indexOf(result.id);
        return (
          <li key={result.id}>
            <Result result={result} number={at < 0 ? undefined : at + 1} query={query} />
          </li>
        );
      })}
    </ol>
  );
}

function Result({ result, number, query }: { result: SearchResult; number?: number; query: string }) {
  const { isPointed, handlers } = usePartner(number);
  const { title, url, site, text } = result;
  return (
    <a
      // Results come from outside, so an address such as javascript: must not become a link.
      href={/^(https?:\/\/|\/(?!\/))/i.test(url) ? url : undefined}
      className={cn(
        "block rounded-lg px-3 py-3 text-sm outline-ring transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none",
        isPointed && "bg-chosen/40 hover:bg-chosen/40",
      )}
      {...handlers}
    >
      <span className="flex items-start gap-2">
        <span className="min-w-0 flex-1 leading-5 font-semibold wrap-anywhere">{title}</span>
        {number && (
          <span
            className={cn(
              "mt-px rounded-full bg-chosen px-[0.4375rem] py-[0.1875rem] text-xs leading-none font-medium text-chosen-ink tabular-nums transition-[opacity,scale,background-color,color] duration-200 motion-reduce:transition-none starting:scale-50 starting:opacity-0",
              isPointed && "bg-primary text-primary-foreground",
            )}
          >
            <span className="sr-only">Source </span>
            {number}
          </span>
        )}
      </span>
      <span className="mt-1 line-clamp-3 leading-5 text-muted-foreground">
        <Found text={text} query={query} />
      </span>
      {site && <span className="mt-1 block truncate text-xs text-muted-foreground">{site}</span>}
    </a>
  );
}

/** Lifts the words people searched for. */
function Found({ text, query }: { text: string; query: string }) {
  const words = query.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) ?? [];
  if (words.length === 0) return text;
  // Always whole words, so "bike" also finds "bikes".
  return text.split(/([\p{L}\p{N}]+)/u).map((part, index) =>
    index % 2 && words.some((word) => part.toLowerCase().startsWith(word)) ? (
      <mark key={index} className="bg-transparent font-medium text-foreground">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

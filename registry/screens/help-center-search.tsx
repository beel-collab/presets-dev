"use client";

import { type KeyboardEvent, useEffect, useRef } from "react";
import { Button } from "@/components/presets/button";
import { findAnswers, type HelpArticle, markWords, searchWords } from "@/components/presets/help-center-find";
import { SearchField } from "@/components/presets/search-field";
import { cn } from "@/lib/utils";

export interface HelpSearchProps {
  articles: HelpArticle[];
  /** What people look for most. Each one is a button. */
  searches: string[];
  search: string;
  onSearch: (search: string) => void;
  /** Goes to an article, or to one part of it. */
  onOpen: (hash: string) => void;
  /** Nothing fits. Takes the words along to a person. */
  onAsk: () => void;
}

/** Answers while people type: the passage itself, with their words in it, and then the other articles. */
export function HelpSearch({ articles, searches, search, onSearch, onOpen, onAsk }: HelpSearchProps) {
  const root = useRef<HTMLDivElement>(null);
  const found = findAnswers(articles, search);
  const [best, ...others] = found;
  const hasWords = search.trim().length > 1 && searchWords(search).length > 0;
  const hashOf = ({ article, section }: (typeof found)[number]) => (section === undefined ? article.id : `${article.id}-${section + 1}`);

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]"))) return;
      event.preventDefault();
      root.current?.querySelector("input")?.focus();
      scrollTo({ top: 0 });
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, []);

  function onArrow(event: KeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const stops = [...root.current!.querySelectorAll<HTMLElement>("input, [data-result]")];
    const next = stops[stops.indexOf(document.activeElement as HTMLElement) + (event.key === "ArrowDown" ? 1 : -1)];
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  return (
    // Without JavaScript nothing could search, so the field is not there. All articles are.
    <div ref={root} role="search" onKeyDown={onArrow} className="noscript:hidden">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (best) onOpen(hashOf(best));
        }}
      >
        <SearchField
          aria-label="Search the help"
          placeholder="What do you need help with?"
          enterKeyHint="search"
          autoComplete="off"
          value={search}
          onValueChange={onSearch}
          className="[&_[data-slot=button]]:right-2 [&_[data-slot=button]]:size-8 [&>svg]:left-4 [&_input]:h-12 [&_input]:rounded-lg [&_input]:bg-card [&_input]:px-11 [&_input]:text-base"
        />
      </form>
      <p role="status" className="sr-only">
        {hasWords && (best ? `${best.article.title}. ${best.passage} ${others.length ? `And ${others.length} more.` : ""}` : "Nothing found")}
      </p>

      {!hasWords ? (
        searches.length > 0 && (
          <p data-hash-home className="mt-4 flex flex-wrap items-center justify-center gap-x-3 text-center text-sm text-orange-ink in-data-picture:text-white">
            <span className="max-sm:w-full">Often asked:</span>
            {searches.map((words) => (
              <button
                key={words}
                type="button"
                onClick={() => {
                  onSearch(words);
                  root.current?.querySelector("input")?.focus();
                }}
                className="inline-flex min-h-8 cursor-pointer items-center rounded-(--radius-button) font-medium underline decoration-current/40 underline-offset-4 outline-ring transition-colors hover:decoration-current focus-visible:outline-2"
              >
                {words}
              </button>
            ))}
          </p>
        )
      ) : best ? (
        <div className="mt-3 overflow-clip rounded-lg border bg-card transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
          <a data-result href={`#${hashOf(best)}`} onClick={() => onSearch("")} className="group/best block p-5 -outline-offset-2 outline-ring transition-colors hover:bg-accent focus-visible:outline-2">
            <span className="font-medium">
              {best.article.title}
              {best.section !== undefined && <span className="font-normal text-muted-foreground">, {best.article.sections[best.section].title.replace(/^./, (letter) => letter.toLowerCase())}</span>}
            </span>
            <span className="mt-2 line-clamp-5 leading-7 text-pretty text-muted-foreground">
              {markWords(best.passage, search).map(({ text, isFound }, index) =>
                isFound ? (
                  <mark key={index} className="rounded-xs bg-yellow-soft font-medium text-yellow-ink">
                    {text}
                  </mark>
                ) : (
                  text
                ),
              )}
            </span>
            <span className="mt-3 inline-block text-sm font-medium underline decoration-foreground/30 underline-offset-4 group-hover/best:decoration-foreground">Read all of it</span>
          </a>
          {others.length > 0 && (
            <ul className="border-t p-1.5">
              {others.slice(0, 4).map((result) => (
                <li key={result.article.id}>
                  <a
                    data-result
                    href={`#${hashOf(result)}`}
                    onClick={() => onSearch("")}
                    className="flex min-h-9 items-center justify-between gap-4 rounded-md px-3.5 py-1.5 text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2"
                  >
                    {result.article.title}
                    <span className="shrink-0 text-xs text-muted-foreground">{result.article.topic}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className={cn("mt-3 flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-5 text-sm")}>
          <p className="min-w-0 wrap-anywhere">
            <span className="block font-medium">Nothing about “{search.trim()}” yet</span>
            <span className="mt-1 block text-muted-foreground">A person can help you. Your words go along.</span>
          </p>
          <Button data-result onClick={onAsk}>
            Ask a person
          </Button>
        </div>
      )}
    </div>
  );
}

"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { PointedSource, renderLinkedMark, type SearchResult, SearchResults, type SearchWithAnswer } from "@/components/presets/ai-search-results";
import { Button } from "@/components/presets/button";
import { CopyButton } from "@/components/presets/copy-button";
import { EmptyState } from "@/components/presets/empty-state";
import { Markdown } from "@/components/presets/markdown";
import { SearchField } from "@/components/presets/search-field";
import { Sources } from "@/components/presets/sources";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export interface AiSearchProps {
  /** Finds results and writes the answer. Throw an error when it did not work. */
  search: SearchWithAnswer;
  /** Searched when the page opens, for example from the address of the page. */
  defaultQuery?: string;
  /** A search that is already done when the page opens, for example by your server. */
  defaultSearch?: FinishedSearch;
  /** Called with each new search, so you can put it into the address of the page. */
  onSearch?: (query: string) => void;
  /** Questions to show before the first search, and when nothing was found. */
  suggestions?: string[];
  className?: string;
}

export interface FinishedSearch {
  query: string;
  results: SearchResult[];
  /** The ids of the results the answer uses. The first one is [1] in the answer. */
  sources: string[];
  answer: string;
  /** What people may want to ask next. */
  more: string[];
}

interface Search extends Omit<FinishedSearch, "results"> {
  state: "searching" | "writing" | "done" | "stopped" | "failed";
  /** Undefined until they are here. */
  results?: SearchResult[];
}

/** A search that answers in words, beside the ordinary results. The numbers in the answer belong to the results. */
export function AiSearch({ search, defaultQuery, defaultSearch, onSearch, suggestions = [], className }: AiSearchProps) {
  const root = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(defaultSearch?.query ?? defaultQuery ?? "");
  const [found, setFound] = useState<Search | undefined>(defaultSearch ? { ...defaultSearch, state: "done" } : defaultQuery ? newSearch(defaultQuery) : undefined);
  const [pointed, setPointed] = useState<number>();
  const running = useRef<AbortController>(undefined);

  async function run(query: string) {
    running.current?.abort();
    const stopper = new AbortController();
    running.current = stopper;
    const change = (to: (now: Search) => Partial<Search>) => setFound((now) => now && { ...now, ...to(now) });
    try {
      for await (const part of search({ query, signal: stopper.signal })) {
        if (stopper.signal.aborted) return;
        if (part.type === "results") change(() => ({ results: part.results, state: "writing" }));
        else if (part.type === "source") change(({ sources }) => ({ sources: [...sources, part.id] }));
        else if (part.type === "text") change(({ answer }) => ({ answer: answer + part.text }));
        else change(() => ({ more: part.questions }));
      }
      // An older search that ends must not end the newer one.
      if (!stopper.signal.aborted) change(() => ({ state: "done" }));
    } catch {
      if (!stopper.signal.aborted) change(() => ({ state: "failed" }));
    }
  }

  // The first search comes from the page. All others start when people press something.
  const start = useRef(() => {
    if (defaultQuery && !defaultSearch) run(defaultQuery);
  });
  useEffect(() => {
    start.current();
    return () => running.current?.abort();
  }, []);

  function searchFor(query: string) {
    setText(query);
    setFound(newSearch(query));
    setPointed(undefined);
    onSearch?.(query);
    run(query);
  }

  /** What people pressed goes away, so the focus moves to the answer. */
  function searchFromButton(query: string) {
    searchFor(query);
    focusAnswer();
  }
  function focusAnswer() {
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[data-answer]")?.focus());
  }

  function stop() {
    running.current?.abort();
    setFound((now) => now && { ...now, state: "stopped" });
    focusAnswer();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (text.trim()) searchFor(text.trim());
    // On phones this closes the keyboard, so the results are in view.
    if (matchMedia("(pointer: coarse)").matches) focusAnswer();
  }

  const { query = "", state, results, sources = [], answer = "", more = [] } = found ?? {};
  const busy = state === "searching" || state === "writing";
  const cited = sources.flatMap((id) => results?.find((result) => result.id === id) ?? []);
  const nothing = results?.length === 0 && !busy;

  return (
    <PointedSource value={{ pointed, onPoint: setPointed }}>
      <div ref={root} data-slot="ai-search" className={cn("@container w-full text-foreground", className)}>
        <form role="search" onSubmit={handleSubmit} className="relative flex gap-2">
          <SearchField aria-label="Search" placeholder="Ask a question, or search for a word" enterKeyHint="search" value={text} onValueChange={setText} className="[&_[data-slot=button]]:right-2 [&_[data-slot=button]]:size-8 [&_input]:h-12 [&_input]:rounded-full [&_input]:px-11 [&_input]:shadow-md [&>svg]:left-4.5 @max-lg:not-focus-within:[&_[data-slot=button]]:hidden @max-lg:[&_[data-slot=button]]:right-12 @max-lg:[&_input]:pr-13 @max-lg:[&_input]:pl-4 @max-lg:focus-within:[&_input]:pr-21 @max-lg:[&>svg]:hidden" />
          {/* With little room it is a round button in the field, so the question has the whole width. */}
          <Button type="submit" className="h-12 rounded-full px-6 @max-lg:absolute @max-lg:top-1 @max-lg:right-1 @max-lg:size-10 @max-lg:px-0">
            <span className="@max-lg:sr-only">Search</span>
            <svg viewBox="0 0 24 24" className="@lg:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
            </svg>
          </Button>
        </form>

        {!found && <Questions title="People often ask" questions={suggestions} onAsk={searchFromButton} className="mt-8" />}

        {found && (
          <div className={cn("mt-8 grid gap-10", nothing ? "mx-auto max-w-xl" : "@3xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] @3xl:gap-10")}>
            <section data-answer tabIndex={-1} aria-label="Answer" aria-busy={busy || undefined} className={cn("min-w-0 scroll-mt-4 self-start outline-none", !nothing && "rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 @3xl:p-5")}>
              {nothing ? (
                <>
                  <EmptyState kind="no-results" title={`Nothing found for “${query}”`} description="Try other words, or one of these questions." className="py-5" />
                  <Questions questions={suggestions} onAsk={searchFromButton} />
                </>
              ) : (
                <>
                  <header className="flex h-8 items-center justify-between gap-4 text-sm">
                    <h2 className="min-w-0 truncate font-semibold">
                      {state === "searching" ? (
                        <TextShimmer>Searching</TextShimmer>
                      ) : state === "writing" && !answer ? (
                        <TextShimmer>{`Reading ${results?.length} ${results?.length === 1 ? "page" : "pages"}`}</TextShimmer>
                      ) : answer || state === "failed" ? (
                        "Answer"
                      ) : (
                        "No short answer"
                      )}
                    </h2>
                    {busy ? (
                      <Button size="sm" variant="ghost" className="-mr-3 text-muted-foreground hover:text-foreground" onClick={stop}>
                        Stop
                      </Button>
                    ) : (
                      // The marks belong to this page, so they do not go into the copy.
                      answer && <CopyButton value={answer.replace(/ ?\[\d+\]/g, "")} variant="ghost" size="icon" aria-label="Copy the answer" className="-mr-2 size-8 text-muted-foreground" />
                    )}
                  </header>
                  {answer ? (
                    <Sources sources={cited}>
                      <Markdown text={answer} streaming={busy} renderSource={renderLinkedMark} className="mt-2 @3xl:text-base @3xl:leading-[1.75]" />
                    </Sources>
                  ) : (
                    state === "done" && <p className="mt-2 text-sm text-muted-foreground">These pages have your words in them.</p>
                  )}
                  {(state === "stopped" || state === "failed") && (
                    <div role={state === "failed" ? "alert" : undefined} className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                      <p className="text-muted-foreground">{state === "stopped" ? "You stopped the answer." : results ? "The answer did not arrive. The results are still here." : "The search did not work. Check your connection."}</p>
                      <Button size="sm" variant="secondary" onClick={() => searchFromButton(query)}>
                        Try again
                      </Button>
                    </div>
                  )}
                  {state === "done" && more.length > 0 && <Questions title="Ask next" questions={more} onAsk={searchFromButton} className="mt-8" />}
                </>
              )}
            </section>

            {!nothing && !(state === "failed" && !results) && !(state === "stopped" && !results) && (
              <section aria-labelledby="ai-search-results" className="min-w-0">
                <h2 id="ai-search-results" className="flex h-8 items-center text-sm font-semibold">
                  {results ? `${results.length} ${results.length === 1 ? "result" : "results"}` : "Results"}
                </h2>
                <SearchResults results={results} sources={sources} query={query} />
              </section>
            )}
          </div>
        )}
        <p role="status" className="sr-only">
          {state === "searching" ? "Searching" : state === "writing" ? "Writing the answer" : state === "done" ? (nothing ? "Nothing found" : answer ? `Answer: ${answer.replace(/ ?\[\d+\]|[*#`]/g, "")}` : `${results?.length} results`) : ""}
        </p>
      </div>
    </PointedSource>
  );
}

const newSearch = (query: string): Search => ({ query, state: "searching", sources: [], answer: "", more: [] });

function Questions({ title, questions, onAsk, className }: { title?: string; questions: string[]; onAsk: (question: string) => void; className?: string }) {
  if (questions.length === 0) return null;
  return (
    <div className={cn("motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0", className)}>
      {title && <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>}
      <ul className="mt-2 grid gap-2">
        {questions.map((question) => (
          <li key={question}>
            <button
              type="button"
              onClick={() => onAsk(question)}
              className="flex min-h-10 pointer-coarse:min-h-11 w-full cursor-pointer items-center justify-between gap-4 rounded-lg bg-secondary/60 px-4 py-2 text-start text-sm outline-ring transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 [&:hover_svg]:translate-x-0.5 [&:hover_svg]:text-foreground"
            >
              {question}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-[translate,color] motion-reduce:transition-none">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

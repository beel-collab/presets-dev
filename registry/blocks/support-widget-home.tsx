"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { SearchField } from "@/components/presets/search-field";
import { Skeleton } from "@/components/presets/skeleton";
import { type Found, findAnswers, markWords, searchWords } from "@/components/presets/support-widget-find";
import { Heading, Icon, paths, Row, TeamLine, Tile } from "@/components/presets/support-widget-parts";
import { type ShownTalk, type SupportArticle, titleOf } from "@/components/presets/support-widget-state";
import { type SupportTeam, timeAgo, useNow } from "@/components/presets/support-widget-time";
import { cn } from "@/lib/utils";

export interface SupportHomeProps {
  articles: SupportArticle[];
  suggested: SupportArticle[];
  talks: ShownTalk[];
  loading: boolean;
  onRetry?: () => void;
  team: SupportTeam;
  search: string;
  onSearch: (search: string) => void;
  onArticle: (id: string, section?: number) => void;
  onTalk: (id: string) => void;
  onAsk: () => void;
  /** People wrote something and did not send it. */
  hasDraft: boolean;
  locale: string;
}

/** The first page: a search that answers, a few articles for this page, and the conversations so far. */
export function SupportHome({ articles, suggested, talks, loading, onRetry, team, search, onSearch, onArticle, onTalk, onAsk, hasDraft, locale }: SupportHomeProps) {
  const root = useRef<HTMLDivElement>(null);
  const hasWords = search.trim().length > 1 && searchWords(search).length > 0;
  const found = hasWords ? findAnswers(articles, search) : [];

  function onArrow(event: KeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const stops = [...root.current!.querySelectorAll<HTMLElement>("input, [data-results] button")];
    const next = stops[stops.indexOf(document.activeElement as HTMLElement) + (event.key === "ArrowDown" ? 1 : -1)];
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  return (
    <div ref={root} className="flex min-h-0 flex-1 flex-col">
      <div data-scroller className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4 [scrollbar-width:thin]">
        {/* Without articles there is nothing to search. */}
        <div role="search" onKeyDown={onArrow} hidden={articles.length === 0}>
          <form
            className="sticky top-0 z-1 bg-popover px-2 pt-1 pb-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (found[0]) onArticle(found[0].article.id, found[0].section);
            }}
          >
            <SearchField
              data-start
              data-support-search
              aria-label="Search the help"
              placeholder="How can we help?"
              enterKeyHint="search"
              autoComplete="off"
              value={search}
              onValueChange={onSearch}
              className="[&_[data-slot=button]]:size-8 [&_[data-slot=button]]:right-1.5 [&_input]:h-11"
            />
          </form>
          <p role="status" className="sr-only">
            {hasWords && (found[0] ? `${found[0].article.title}. ${found[0].passage}` : "Nothing found")}
          </p>
          {hasWords && <Results found={found} search={search.trim()} onArticle={onArticle} />}
        </div>

        {!hasWords && (
          <div className="flex flex-col gap-5 pt-2">
            {suggested.length > 0 && (
              <section>
                <Heading>For this page</Heading>
                <ul>
                  {suggested.map(({ id, title }) => (
                    <li key={id}>
                      <Row onClick={() => onArticle(id)} className="group/row">
                        <Tile path={paths.page} />
                        <span className="min-w-0 flex-1 text-pretty">{title}</span>
                        <Icon path={paths.next} className="text-muted-foreground transition-transform group-hover/row:translate-x-0.5 motion-reduce:transition-none" />
                      </Row>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {articles.length === 0 && !talks.length && !loading && !onRetry && <p className="px-3 text-sm leading-6 text-pretty text-muted-foreground">Tell us what you need help with. Our conversations show up here.</p>}
            <Talks talks={talks} loading={loading} onRetry={onRetry} onTalk={onTalk} locale={locale} />
          </div>
        )}
      </div>

      <div className="@container flex shrink-0 items-center gap-3 border-t py-3 pr-4 pb-[max(0.75rem,var(--safe-bottom,0px))] pl-4">
        <TeamLine team={team} locale={locale} className="flex-1" />
        <Button onClick={onAsk} className="px-3.5">
          {hasDraft ? "Go on writing" : "Write to us"}
        </Button>
      </div>
    </div>
  );
}

function Results({ found, search, onArticle }: { found: Found[]; search: string; onArticle: SupportHomeProps["onArticle"] }) {
  const [best, ...others] = found;
  if (!best) {
    return (
      <div className="px-3 py-5 text-sm">
        <p className="font-semibold wrap-anywhere">Nothing about “{search}” yet</p>
        <p className="mt-1 text-pretty text-muted-foreground">Write to us. What you searched for goes along, so you do not have to type it again.</p>
      </div>
    );
  }
  const { article, section, passage } = best;
  return (
    <div data-results className="transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
      <div className="px-2">
        <button
          type="button"
          onClick={() => onArticle(article.id, section)}
          className="group/best block w-full cursor-pointer rounded-lg bg-secondary/60 p-4 text-left text-sm outline-ring transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
        >
          <span className="block font-semibold text-pretty">
            {article.title}
            {section !== undefined && <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{article.sections[section].title}</span>}
          </span>
          <span className="mt-2 line-clamp-6 leading-6 text-pretty text-muted-foreground">
            {markWords(passage, search).map(({ text, isFound }, index) =>
              isFound ? (
                <mark key={index} className="bg-transparent font-medium text-foreground">
                  {text}
                </mark>
              ) : (
                text
              ),
            )}
          </span>
          <span className="mt-3 inline-block font-medium underline decoration-foreground/30 underline-offset-4 group-hover/best:decoration-foreground">Read all of it</span>
        </button>
      </div>
      {others.length > 0 && (
        <ul className="pt-2">
          {others.slice(0, 4).map((result) => (
            <li key={result.article.id}>
              <Row onClick={() => onArticle(result.article.id, result.section)}>
                <span className="min-w-0 flex-1 text-pretty">{result.article.title}</span>
              </Row>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const few = 3;

function Talks({ talks, loading, onRetry, onTalk, locale }: Pick<SupportHomeProps, "talks" | "loading" | "onRetry" | "onTalk" | "locale">) {
  const now = useNow();
  const [showsAll, setShowsAll] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  if (!loading && !onRetry && talks.length === 0) return null;
  return (
    <section>
      <Heading>Your conversations</Heading>
      {onRetry ? (
        <div className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
          <p role="alert" className="text-pretty">
            They did not load.
          </p>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      ) : loading ? (
        <div role="status">
          <span className="sr-only">Loading your conversations</span>
          {[60, 75].map((width) => (
            <div key={width} aria-hidden="true" className="flex h-15 flex-col justify-center gap-2.5 px-3">
              <Skeleton className="h-3" style={{ width: `${width}%` }} />
              <Skeleton className="h-3" style={{ width: `${width + 20}%` }} />
            </div>
          ))}
        </div>
      ) : (
        <ul ref={list}>
          {(showsAll ? talks : talks.slice(0, few)).map(({ id, messages, unread }) => {
            const last = messages.at(-1)!;
            const isFailed = messages.some(({ state }) => state === "failed");
            const team = messages.findLast(({ from }) => from === "team");
            return (
              <li key={id}>
                <Row onClick={() => onTalk(id)} className="items-start py-2.5">
                  {team?.name ? <Avatar name={team.name} src={team.src} aria-hidden="true" className="mt-0.5 size-8" /> : <Tile path={paths.chat} />}
                  <span className="min-w-0 flex-1">
                    <span className={cn("line-clamp-2 text-pretty", unread && "font-medium")}>
                      {unread ? <span className="sr-only">New answer. </span> : null}
                      {titleOf(messages) || "Picture"}
                    </span>
                    <span className={cn("mt-0.5 block truncate text-muted-foreground", isFailed && "text-destructive")}>
                      {isFailed ? "A message was not sent" : last.from === "team" ? `${last.name?.split(" ")[0] ?? "We"} answered` : messages.length === 1 ? "No answer yet" : "You wrote last"}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-xs leading-5 text-muted-foreground tabular-nums">
                    {now !== null && timeAgo(last.at, now, locale)}
                    {unread ? <span aria-hidden="true" className="size-2 rounded-full bg-primary" /> : null}
                  </span>
                </Row>
              </li>
            );
          })}
        </ul>
      )}
      {!loading && !onRetry && !showsAll && talks.length > few && (
        <Row
          className="text-muted-foreground"
          onClick={() => {
            setShowsAll(true);
            // This button goes away, so the focus moves to the first one that is new in the list.
            requestAnimationFrame(() => list.current?.querySelectorAll("button")[few]?.focus());
          }}
        >
          Show all {talks.length}
        </Row>
      )}
    </section>
  );
}

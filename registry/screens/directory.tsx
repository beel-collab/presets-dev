"use client";

import { type ReactNode, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { CompanyMark } from "@/components/presets/company-mark";
import { DirectoryFace, DirectoryIcon } from "@/components/presets/directory-face";
import { useFaceGlide } from "@/components/presets/directory-glide";
import { DirectoryList, type DirectoryListHandle } from "@/components/presets/directory-list";
import type { Colleague, Place } from "@/components/presets/directory-people";
import { DirectoryPerson } from "@/components/presets/directory-person";
import { findPeople, type Match, toEntries } from "@/components/presets/directory-search";
import { getPresence, writeTime } from "@/components/presets/directory-time";
import { EmptyState } from "@/components/presets/empty-state";
import { SearchField } from "@/components/presets/search-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

const nobody: Colleague[] = [];
const nowhere: Place[] = [];

export interface DirectoryProps {
  /** The name of your company. Without a logo, it shows in words. */
  company: string;
  /** Your logo, as an svg or an img. */
  logo?: ReactNode;
  /** Everybody. Leave it out while you load. */
  people?: Colleague[];
  /** The offices, each with its time zone. Leave it out while you load. */
  places?: Place[];
  /** The id of the person who is signed in. Without it, the hours you share do not show. */
  me?: string;
  /** The moment it is now, such as “2026-03-11T14:20:00Z”. */
  now: string;
  /** The address of a chat with somebody, in the app you use. Without it, there is no button for it. */
  chatHref?: (person: Colleague) => string | undefined;
  /** The id of the person to start with. */
  defaultPerson?: string;
  /** Called with the id of the person who is open, or undefined on the first page. */
  onPersonChange?: (id: string | undefined) => void;
  loading?: boolean;
  /** Shows a message with a button to try again. */
  onRetry?: () => void;
  locale?: string;
}

export function Directory({
  company,
  logo,
  people: givenPeople,
  places: givenPlaces,
  me: myId,
  now: nowText,
  chatHref,
  defaultPerson,
  onPersonChange,
  loading: isLoading = false,
  onRetry,
  locale = "en-US",
}: DirectoryProps) {
  const people = givenPeople ?? nobody;
  const places = givenPlaces ?? nowhere;
  const loading = isLoading || ((!givenPeople || !givenPlaces) && !onRetry);
  /** The people you walked past. The last one is open. */
  const [trail, setTrail] = useState<string[]>(defaultPerson ? [defaultPerson] : []);
  const [search, setSearch] = useState("");
  const [place, setPlace] = useState<string>();
  const [team, setTeam] = useState("");

  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const list = useRef<DirectoryListHandle>(null);
  /** Where the focus and the page go after a change. */
  const goal = useRef<{ person?: string; top: number }>(undefined);
  const listTop = useRef(0);

  const now = Date.parse(nowText);
  const byId = useMemo(() => new Map(people.map((one) => [one.id, one])), [people]);
  const placeById = useMemo(() => new Map(places.map((one) => [one.id, one])), [places]);
  const entries = useMemo(() => toEntries(people, placeById), [people, placeById]);
  const here = useMemo(
    () => new Set(people.filter((one) => getPresence(one, placeById.get(one.place)?.zone ?? "UTC", now, locale).isHere).map(({ id }) => id)),
    [people, placeById, now, locale],
  );
  const skills = useMemo(() => {
    const counts = new Map<string, number>();
    for (const skill of people.flatMap(({ knows }) => knows)) counts.set(skill, (counts.get(skill) ?? 0) + 1);
    return counts;
  }, [people]);
  const topics = [...skills].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const teams = [...new Set(people.map((one) => one.team))];

  // Typing stays quick, and the faces follow as fast as they can.
  const words = useDeferredValue(search).trim();
  const found = useMemo(() => findPeople(entries, words), [entries, words]);
  const shown = found.matches.filter(({ person }) => (!place || person.place === place) && (!team || person.team === team));
  const groups = words ? [{ matches: shown }] : teams.map((title) => ({ title, matches: shown.filter(({ person }) => person.team === title).sort(byLead) })).filter(({ matches }) => matches.length);

  const me = byId.get(myId ?? "");
  const open = byId.get(trail.at(-1) ?? "");
  const page = open?.id ?? "";
  const remember = useFaceGlide(root, page);
  const isReady = !loading && !onRetry;

  useLayoutEffect(() => {
    const next = goal.current;
    goal.current = undefined;
    if (!next) return;
    if (!next.person || !list.current?.focus(next.person)) heading.current?.focus({ preventScroll: true });
    scrollTo({ top: next.top, behavior: "instant" });
  }, [page]);

  function go(next: string[], way: number, pressed?: HTMLElement) {
    const id = next.at(-1);
    if (id === page) return;
    if (!page) listTop.current = scrollY;
    remember(way, pressed);
    goal.current = id ? { top: 0 } : { top: listTop.current, person: page };
    setTrail(next);
    onPersonChange?.(id);
  }

  const back = () => go(trail.slice(0, -1), trail.length > 1 ? 0 : -1);
  /** Walking to the person you came from goes back, so the trail does not go around in circles. */
  const walk = (id: string, pressed: HTMLElement, way = 0) => (trail.includes(id) ? go(trail.slice(0, trail.indexOf(id) + 1), way, pressed) : go([...trail, id], way, pressed));

  function changeSearch(next: string) {
    setSearch(next);
    scrollTo({ top: 0, behavior: "instant" });
    if (!page) return;
    // Typing always shows the faces. The focus stays in the search.
    remember(-1);
    setTrail([]);
    onPersonChange?.(undefined);
  }

  function searchFor(skill: string) {
    changeSearch(skill);
    setPlace(undefined);
    setTeam("");
    if (page) goal.current = { top: 0 };
    else heading.current?.focus({ preventScroll: true });
  }

  function goHome() {
    setSearch("");
    setPlace(undefined);
    setTeam("");
    listTop.current = 0;
    if (page) go([], -1);
    else scrollTo({ top: 0, behavior: "instant" });
  }

  const focusSearch = () => root.current?.querySelector<HTMLElement>("input[type=search]")?.focus();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable], [role=dialog], [role=listbox]")) return;
      if (event.key === "/") {
        event.preventDefault();
        focusSearch();
      } else if (event.key === "Escape" && page) back();
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  });

  const previous = byId.get(trail.at(-2) ?? "");

  return (
    <div ref={root} className="@container min-h-dvh w-full bg-background text-foreground">
      <a href="#directory" className="fixed top-2 left-2 z-50 -translate-y-16 opacity-0 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground outline-ring focus:translate-y-0 focus:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2">
        Skip to the people
      </a>
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 @2xl:gap-6 @2xl:px-8">
          <button type="button" onClick={goHome} aria-label={`${company}, all people`} className="flex h-10 pointer-coarse:h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-(--radius-button) font-semibold tracking-tight outline-ring focus-visible:outline-2 @4xl:w-44">
            <CompanyMark name={company} logo={logo} />
          </button>
          <SearchField
            aria-label="Search people"
            aria-keyshortcuts="/"
            placeholder="Name or skill"
            value={search}
            onValueChange={changeSearch}
            disabled={!isReady}
            onKeyDown={(event) => {
              if (event.key === "Enter" && shown[0] && words === search.trim()) walk(shown[0].person.id, event.currentTarget, 1);
              else if (event.key === "ArrowDown" && list.current?.focus()) event.preventDefault();
            }}
            className="mx-auto max-w-xl flex-1"
          />
          <div className="flex shrink-0 justify-end @4xl:w-44">
            {me && isReady && (
              <button type="button" onClick={(event) => walk(me.id, event.currentTarget)} className="grid size-10 pointer-coarse:size-11 cursor-pointer place-items-center rounded-full outline-ring focus-visible:outline-2">
                <DirectoryFace person={me} isHere={here.has(me.id)} size="sm" />
                <span className="sr-only">You, {me.name}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="directory" tabIndex={-1} className="mx-auto max-w-7xl px-4 pt-6 pb-20 outline-hidden @2xl:px-8 @2xl:pt-8">
        {onRetry && !loading ? (
          <>
            <h1 className="sr-only">People</h1>
            <EmptyState kind="error" as="h2" title="The people did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} className="py-24" />
          </>
        ) : open && isReady ? (
          <>
            <Button variant="ghost" onClick={back} className="mb-4 -ml-3 max-w-full pointer-coarse:h-11 @4xl:mb-0 [&>span]:min-w-0">
              <DirectoryIcon path="m15 6-6 6 6 6" />
              <span className="truncate">{previous ? previous.name : words ? "Back to the search" : "Everybody"}</span>
            </Button>
            <DirectoryPerson
              key={open.id}
              person={open}
              people={byId}
              places={placeById}
              me={me}
              now={now}
              locale={locale}
              heading={heading}
              chatHref={chatHref}
              countKnows={(skill) => skills.get(skill) ?? 1}
              onOpen={walk}
              onSearch={searchFor}
            />
          </>
        ) : (
          <>
            <div className="mb-5 flex h-9 items-center justify-between gap-4">
              <h1 ref={heading} tabIndex={-1} className="rounded-sm text-2xl font-semibold tracking-tight outline-ring @2xl:text-3xl focus-visible:outline-2 focus-visible:outline-offset-4">
                People {isReady && <span className="ml-1 text-base font-normal tracking-normal text-muted-foreground tabular-nums">{shown.length}</span>}
              </h1>
              {teams.length > 1 && isReady && (
                <Select value={team} onValueChange={(next) => setTeam(next ?? "")} items={[{ value: "", label: "All teams" }, ...teams.map((one) => ({ value: one, label: one }))]}>
                  <SelectTrigger aria-label="Team" className="w-44 pointer-coarse:h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["", ...teams].map((one) => (
                      <SelectItem key={one} value={one}>
                        {one || "All teams"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            {loading ? (
              <ListSkeleton />
            ) : people.length === 0 ? (
              <EmptyState as="h2" title="Nobody is here yet" description="People show up here when they join the company." className="py-24" />
            ) : (
              <>
                {places.length > 1 && (
                  <div role="group" aria-label="Places" className="mb-6 grid grid-cols-2 gap-2 @3xl:grid-cols-4 @3xl:gap-3">
                    {places.map((one) => {
                      const there = people.filter((person) => person.place === one.id);
                      const count = there.filter(({ id }) => here.has(id)).length;
                      const isPressed = place === one.id;
                      return (
                        <button
                          key={one.id}
                          type="button"
                          aria-pressed={isPressed}
                          onClick={() => setPlace(isPressed ? undefined : one.id)}
                          className={cn(
                            "min-w-0 cursor-pointer rounded-xl px-3.5 py-3 text-left text-sm outline-ring transition-colors focus-visible:outline-2 @2xl:p-4",
                            isPressed ? "bg-secondary inset-ring-2 inset-ring-foreground" : "bg-muted hover:bg-secondary dark:bg-card",
                          )}
                        >
                          <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                            <span className="max-w-full truncate font-semibold">{one.name}</span>
                            <span className="text-muted-foreground tabular-nums">{writeTime(now, one.zone, locale)}</span>
                          </span>
                          <span className="mt-1 block truncate text-muted-foreground tabular-nums">
                            {count} of {there.length} at work
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {topics.length > 0 && !words && !place && !team && (
                  <div role="group" aria-label="Ask somebody about" className="mb-8 text-sm @2xl:flex @2xl:items-baseline @2xl:gap-3">
                    <p aria-hidden="true" className="shrink-0 text-muted-foreground">
                      Ask somebody about
                    </p>
                    {/* On a phone they are one row that slides. */}
                    <div className="flex gap-2 @max-2xl:-mx-4 @max-2xl:mt-1 @max-2xl:overflow-x-auto @max-2xl:px-4 @max-2xl:py-1 @max-2xl:[scrollbar-width:none] @2xl:flex-wrap">
                      {topics.map(([skill]) => (
                        <Button key={skill} variant="secondary" size="sm" onClick={() => searchFor(skill)} className="shrink-0 pointer-coarse:h-10">
                          {skill.charAt(0).toLocaleUpperCase(locale) + skill.slice(1)}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                {found.isGuess && shown.length > 0 && <p className="mb-3 text-sm text-muted-foreground wrap-anywhere">Nobody fits “{words}”. Did you mean one of these?</p>}
                {shown.length ? (
                  <DirectoryList ref={list} groups={groups} search={found.isGuess ? "" : words} isHere={({ id }) => here.has(id)} placeName={(person) => placeById.get(person.place)?.name ?? ""} onOpen={(id, pressed) => walk(id, pressed, 1)} onLeave={focusSearch} />
                ) : (
                  <EmptyState
                    kind="no-results"
                    as="h2"
                    title={words ? `Nobody fits “${words}”${place || team ? " here" : ""}` : "Nobody from this team works here"}
                    description={found.matches.length ? `${found.matches.length} ${found.matches.length === 1 ? "person does" : "people do"} in other places or teams.` : "Try a job, a team or something they know."}
                    action={
                      <Button
                        variant="secondary"
                        onClick={() => {
                          if (found.matches.length) {
                            setPlace(undefined);
                            setTeam("");
                            heading.current?.focus({ preventScroll: true });
                          } else {
                            changeSearch("");
                            focusSearch();
                          }
                        }}
                      >
                        {found.matches.length ? "Look everywhere" : "Clear the search"}
                      </Button>
                    }
                  />
                )}
              </>
            )}
          </>
        )}
        <p role="status" className="sr-only">
          {isReady && !page && (words || place || team) ? `${shown.length} ${shown.length === 1 ? "person" : "people"}` : ""}
        </p>
      </main>
    </div>
  );

  /** Who leads the team comes first, then everybody by name. */
  function byLead(a: Match, b: Match) {
    const isLead = ({ person }: Match) => byId.get(person.boss ?? "")?.team !== person.team;
    return Number(isLead(b)) - Number(isLead(a)) || a.person.name.localeCompare(b.person.name);
  }
}

function ListSkeleton(): ReactNode {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <div className="mb-8 grid grid-cols-2 gap-2 @3xl:grid-cols-4 @3xl:gap-3">
        {[0, 1, 2, 3].map((one) => (
          <Skeleton key={one} className="h-19 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-x-4 @xl:grid-cols-2 @4xl:grid-cols-3 @7xl:grid-cols-4">
        {Array.from({ length: 16 }, (_, one) => (
          <div key={one} className={cn("flex h-14 items-center gap-3", one > 7 && "@max-xl:hidden")}>
            <Skeleton className="size-11 shrink-0 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

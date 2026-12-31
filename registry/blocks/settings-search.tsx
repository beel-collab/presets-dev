"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { type MouseEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { matchTitle } from "@/components/presets/command-search";
import { EmptyState } from "@/components/presets/empty-state";
import type { Setting, SettingsPage, SettingValue } from "@/components/presets/settings-search-pages";
import { SettingRow } from "@/components/presets/settings-search-row";
import { cn } from "@/lib/utils";

export interface SettingsSearchProps {
  pages: SettingsPage[];
  /** What each setting is now, by its id. True or false for a switch. Leave it out while you load. */
  values?: Record<string, SettingValue>;
  /** Shows gray shapes in place of the values while you load them. */
  loading?: boolean;
  /** Starts with this search, such as the word in a link from your help pages. */
  defaultSearch?: string;
  /** Saves one setting. Throw an error when it did not work, and the setting goes back. */
  onSave: (id: string, value: SettingValue) => Promise<unknown>;
}

interface Result {
  setting: Setting;
  page: number;
  letters: number[];
}

function search(pages: SettingsPage[], words: string): Result[] {
  return pages
    .flatMap(({ name, settings }, page) =>
      settings.flatMap((setting) => {
        const match = matchTitle(words, setting.name, `${setting.keywords ?? ""} ${name} ${setting.description ?? ""}`);
        return match ? [{ setting, page, ...match }] : [];
      }),
    )
    .sort((a, b) => b.score - a.score);
}

export function SettingsSearch({ pages, values, loading: isLoading, defaultSearch = "", onSave }: SettingsSearchProps) {
  const loading = isLoading || !values;
  const [words, setWords] = useState(defaultSearch);
  const [page, setPage] = useState(0);
  /** The setting that the search brought people to. The number makes finding it twice in a row work. */
  const [found, setFound] = useState<{ id: string; from: number; time: number }>();
  const [lit, setLit] = useState(false);
  const [changed, setChanged] = useState<Record<string, SettingValue>>({});
  /** The settings that went back because they did not save. */
  const [failed, setFailed] = useState<string[]>([]);
  const body = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const last = useRef<Record<string, number>>({});
  /** What your server took since the page opened. */
  const saved = useRef<Record<string, SettingValue>>({});
  /** Each setting saves one change after the other, so an old one never lands on top of a new one. */
  const line = useRef<Record<string, Promise<void>>>({});

  const query = words.trim();
  const results = query ? search(pages, query) : [];
  const valueOf = (id: string) => changed[id] ?? values?.[id];

  // The row starts where the result was, and goes to its place on the page. People see that it is the same thing.
  useLayoutEffect(() => {
    const row = found && body.current?.querySelector<HTMLElement>(`[data-setting="${CSS.escape(found.id)}"]`);
    if (!row) return;
    const { top, bottom } = row.getBoundingClientRect();
    if (top < 0 || bottom > innerHeight) row.scrollIntoView({ block: "center" });
    row.querySelector<HTMLElement>("a, button, [role=switch], [role=combobox], [role=radio][aria-checked=true]")?.focus({ preventScroll: true });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const options = { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
    const others = [...(body.current?.querySelectorAll("[data-setting], [data-page-name], nav") ?? [])].filter((other) => other !== row);
    const moves = [
      row.animate({ transform: [`translateY(${found.from - row.getBoundingClientRect().top}px)`, "none"] }, options),
      ...others.map((other) => other.animate({ opacity: [0, 1] }, { duration: 280, easing: "ease-in" })),
    ];
    return () => moves.forEach((move) => move.cancel());
  }, [found]);

  useEffect(() => {
    if (!found) return;
    const timer = setTimeout(() => setLit(false), 1600);
    return () => clearTimeout(timer);
  }, [found]);

  function goTo(event: MouseEvent, { setting, page }: Result) {
    const from = event.currentTarget.getBoundingClientRect().top;
    setPage(page);
    setWords("");
    setLit(true);
    setFound({ id: setting.id, from, time: event.timeStamp });
  }

  function clear() {
    setWords("");
    input.current?.focus();
  }

  function change(id: string, value: SettingValue) {
    const number = (last.current[id] = (last.current[id] ?? 0) + 1);
    const isLast = () => last.current[id] === number;
    setFailed((all) => all.filter((one) => one !== id));
    setChanged((all) => ({ ...all, [id]: value }));
    line.current[id] = (line.current[id] ?? Promise.resolve()).then(async () => {
      // People changed it again while it waited.
      if (!isLast()) return;
      try {
        await onSave(id, value);
        saved.current[id] = value;
      } catch {
        // A newer change of the same setting wins.
        if (!isLast()) return;
        setChanged(({ [id]: _, ...rest }) => (id in saved.current ? { ...rest, [id]: saved.current[id] } : rest));
        setFailed((all) => [...all, id]);
      }
    });
  }

  function showValue({ id, type, choices }: Setting) {
    const value = valueOf(id);
    if (loading || type === "link") return "";
    return type === "switch" ? (value ? "On" : "Off") : (choices?.find((choice) => choice.value === value)?.label ?? "");
  }

  return (
    <Card className="@container w-full max-w-4xl gap-0 overflow-clip p-0 text-sm">
      <Autocomplete.Root
        inline
        open={query !== ""}
        mode="none"
        autoHighlight="always"
        keepHighlight
        items={results}
        itemToStringValue={(result: Result) => result.setting.name}
        value={words}
        onValueChange={(next, { reason }) => {
          // Choosing a setting must not write its name in the search.
          if (reason !== "item-press") setWords(next);
        }}
      >
        <div className="flex flex-col gap-3 border-b p-4 @2xl:flex-row @2xl:items-center @2xl:justify-between @2xl:px-5">
          <h2 className="text-lg font-semibold">Settings</h2>
          <div className="relative @2xl:w-72">
            <svg className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <Autocomplete.Input
              ref={input}
              aria-label="Search settings"
              placeholder="Search settings"
              onKeyDown={(event) => {
                if (event.key !== "Escape" || !words) return;
                // The first press clears the search. The next one can close a dialog around it.
                event.preventDefault();
                event.stopPropagation();
                clear();
              }}
              className="h-8 pointer-coarse:h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-9 text-base outline-ring transition-colors placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:-outline-offset-1 sm:text-sm"
            />
            {words && (
              <Button variant="ghost" size="icon" aria-label="Clear search" className="absolute top-1 right-1 size-7 text-muted-foreground" onClick={clear}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </Button>
            )}
          </div>
        </div>
        <Autocomplete.Status className="sr-only">{query && results.length > 0 ? `${results.length} ${results.length === 1 ? "setting" : "settings"}` : ""}</Autocomplete.Status>

        <div hidden={!query} className="@2xl:min-h-120">
          <Autocomplete.List aria-label="Settings" className="p-2 outline-hidden empty:hidden">
            {results.map((result) => (
              <Autocomplete.Item
                key={result.setting.id}
                value={result}
                onClick={(event) => goTo(event, result)}
                className="flex min-h-12 cursor-pointer items-center gap-4 rounded-lg px-2 py-2.5 outline-hidden select-none data-highlighted:bg-accent @2xl:px-4"
              >
                {pages[result.page].icon && <PageIcon path={pages[result.page].icon} className="text-muted-foreground" />}
                <span className="min-w-0 flex-1">
                  <span className="block font-medium wrap-anywhere">
                    <Marked text={result.setting.name} letters={result.letters} />
                  </span>
                  <span className="mt-0.5 block text-pretty text-muted-foreground">
                    {pages[result.page].name}
                    {result.setting.description && `: ${result.setting.description}`}
                  </span>
                </span>
                <span className="max-w-2/5 shrink-0 truncate font-medium">{showValue(result.setting)}</span>
              </Autocomplete.Item>
            ))}
          </Autocomplete.List>
          {query && results.length === 0 && (
            <EmptyState
              kind="no-results"
              title={`No setting for “${query}”`}
              description="Try another word for it."
              action={
                <Button variant="secondary" onClick={clear}>
                  Show all settings
                </Button>
              }
            />
          )}
        </div>
      </Autocomplete.Root>

      {/* Stays on the page while people search, so a result has a place to go to. */}
      <div ref={body} hidden={query !== ""} className={cn("@2xl:min-h-120 @2xl:grid-cols-[13.5rem_minmax(0,1fr)]", !query && "@2xl:grid")}>
        {/* A phone shows all pages under each other, so it needs no list of them. */}
        <nav aria-label="Settings pages" className="hidden border-e bg-muted/50 p-3 @2xl:block">
          <ul className="flex flex-col gap-0.5">
            {pages.map(({ name, icon }, index) => (
              <li key={name}>
                <button
                  type="button"
                  aria-current={index === page ? "page" : undefined}
                  onClick={() => setPage(index)}
                  className="flex h-9 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-start text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 aria-[current]:bg-secondary aria-[current]:font-medium aria-[current]:text-foreground"
                >
                  {icon && <PageIcon path={icon} />}
                  <span className="truncate">{name}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 overflow-clip">
          {pages.map(({ name, description, settings }, index) => (
            <section key={name} aria-label={`${name} settings`} className={cn(index !== page && "@2xl:hidden")}>
              <div data-page-name="" className={cn("px-4 pt-4 pb-1.5 @2xl:px-5", index > 0 && "@max-2xl:border-t")}>
                <h3 className="text-lg font-semibold">{name}</h3>
                {description && <p className="text-muted-foreground">{description}</p>}
              </div>
              <div className="divide-y">
                {settings.map((setting) => (
                  <SettingRow
                    key={setting.id}
                    setting={setting}
                    value={valueOf(setting.id)}
                    found={lit && found?.id === setting.id}
                    problem={failed.includes(setting.id) ? "That did not save. Try again." : undefined}
                    loading={loading}
                    onChange={(value) => change(setting.id, value)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </Card>
  );
}

function PageIcon({ path, className }: { path?: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4.5 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

/** Shows which letters matched. */
function Marked({ text, letters }: { text: string; letters: number[] }) {
  if (letters.length === 0) return text;
  return Array.from({ length: text.length }, (_, index) => (
    <span key={index} className={letters.includes(index) ? "rounded-xs bg-yellow-soft text-yellow-ink underline underline-offset-4" : undefined}>
      {text[index]}
    </span>
  ));
}

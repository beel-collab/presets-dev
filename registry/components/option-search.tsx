"use client";

import { Combobox } from "@base-ui/react/combobox";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

export interface OptionSearchProps<Item> {
  /**
   * Asks your server while people type, and returns the options that match. Pass the signal on to fetch, so old requests stop.
   * `items` are then the options before typing, such as recent ones. A plain Error that you throw shows its message.
   */
  search?: (text: string, signal: AbortSignal) => Promise<readonly Item[]> | readonly Item[];
  /** How many letters it takes to ask the server. With 0 it also asks when the list opens. */
  minLetters?: number;
  /** Adds “Create …” when no option has the typed name. Save it and return the new option. A plain Error that you throw shows its message. */
  onCreate?: (name: string) => Promise<Item> | Item;
}

/** A row that does something. It is one of the options, so arrow keys and Enter reach it. */
export class OptionAction {
  readonly value: string;
  constructor(
    readonly kind: "create" | "retry",
    readonly label: string,
    readonly busy: boolean,
    readonly locked: boolean,
  ) {
    this.value = `option-action:${kind}`;
  }
}

interface Answer<Item> {
  query: string;
  items: readonly Item[];
  error?: string;
}

interface OptionSearchSettings<Item> extends OptionSearchProps<Item> {
  items: readonly Item[];
  /** Options people chose, which may be missing from `items` and from the answer. */
  chosen: readonly Item[];
  getLabel: (item: Item) => string;
  getValue: (item: Item) => unknown;
  /** `untouched` means people did not type or close the list while it was saved. `leaving` means they tried to close it. */
  onCreated: (item: Item, how: { untouched: boolean; leaving: boolean }) => void;
}

/** How long people have to stop typing before the server is asked. */
const typingPause = 250;

const oneSpace = (text: string) => text.trim().replace(/\s+/g, " ");
const plain = (text: string) => oneSpace(text).normalize().toLowerCase();

/** Errors from fetch and from broken code have other names, and their messages are not for people. */
const explain = (error: unknown, otherwise: string) => (error instanceof Error && error.name === "Error" && error.message) || otherwise;

/** What the list shows while people type, for the combobox and the multi-select. */
export function useOptionSearch<Item>({ search, minLetters = 1, onCreate, items, chosen, getLabel, getValue, onCreated }: OptionSearchSettings<Item>) {
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState<Answer<Item> | null>(null);
  const [searching, setSearching] = useState(false);
  const [creating, setCreating] = useState<string[]>([]);
  const [problem, setProblem] = useState("");
  const [made, setMade] = useState<Item[]>([]);
  const request = useRef<AbortController>(null);
  const firstAnswer = useRef<Answer<Item>>(null);
  const turn = useRef(0);
  const leaving = useRef(false);
  const mounted = useRef(false);
  const latest = useRef(onCreated);

  useLayoutEffect(() => {
    latest.current = onCreated;
  });
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      request.current?.abort();
    };
  }, []);

  const asks = (query: string) => Boolean(search) && query.length >= minLetters;
  const add = (list: readonly Item[], more: readonly Item[]) =>
    more.reduce((all, item) => (all.some((other) => getValue(other) === getValue(item)) ? all : [...all, item]), list);

  const query = oneSpace(text);
  const tooShort = Boolean(search) && query !== "" && !asks(query);
  const settled = !asks(query) || answer?.query === query;
  const error = settled ? answer?.error : undefined;
  // Nothing useful to show until the first answer is here.
  const waiting = !settled && (!answer?.query || answer.query.length < minLetters || Boolean(answer.error));
  // Until the new answer is here, the list stays as it was for the last one.
  const shownFor = settled ? query : (answer?.query ?? "");
  const hasName = (item: Item) => [plain(query), plain(shownFor)].includes(plain(getLabel(item)));

  let list = items;
  if (!search) list = add(items, made);
  else if (!answer) list = add(items, chosen);
  else list = query ? answer.items : add(answer.items, chosen);

  const canCreate = Boolean(onCreate && query && !tooShort && !waiting && !error);
  // The server may not know a new option yet, or may leave out a chosen one.
  if (canCreate && search) list = add(list, add(made, chosen).filter(hasName));

  let action: OptionAction | null = null;
  if (error) action = new OptionAction("retry", searching ? "Trying again…" : "Try again", searching, searching);
  else if (canCreate && !list.some(hasName)) {
    const busy = creating.includes(plain(query));
    action = new OptionAction("create", busy ? `Creating “${query}”…` : `Create “${query}”`, busy, busy || !settled);
  }

  function stop() {
    request.current?.abort();
    setSearching(false);
  }

  async function ask(next: string, pause = 0) {
    request.current?.abort();
    const { signal } = (request.current = new AbortController());
    if (pause) await new Promise((done) => setTimeout(done, pause));
    if (signal.aborted) return;
    setSearching(true);
    let result: Answer<Item>;
    try {
      result = { query: next, items: await search!(next, signal) };
    } catch (cause) {
      result = { query: next, items: [], error: explain(cause, "The search did not work.") };
    }
    // A newer search has started, so this answer is too old to show.
    if (signal.aborted) return;
    if (!next && !result.error) firstAnswer.current = result;
    setAnswer(result);
    setSearching(false);
  }

  function type(next: string) {
    turn.current += 1;
    setText(next);
    setProblem("");
    const nextQuery = oneSpace(next);
    if (!search || nextQuery === query) return;
    const known = nextQuery ? answer : firstAnswer.current;
    if (asks(nextQuery) && (known?.query !== nextQuery || known.error)) ask(nextQuery, nextQuery ? typingPause : 0);
    else stop();
    if (!nextQuery) setAnswer(known);
    else if (!asks(nextQuery)) setAnswer({ query: nextQuery, items: [] });
  }

  /** Back to the options before typing. */
  function reset() {
    turn.current += 1;
    stop();
    setText("");
    setProblem("");
    setAnswer(firstAnswer.current);
  }

  function start() {
    reset();
    if (asks("")) ask("");
  }

  async function create(name: string) {
    const startedAt = turn.current;
    leaving.current = false;
    setProblem("");
    setCreating((all) => [...all, plain(name)]);
    let item: Item | undefined;
    let failure = "";
    try {
      item = await onCreate!(name);
    } catch (cause) {
      failure = explain(cause, `“${name}” was not created. Try again.`);
    }
    if (!mounted.current) return;
    // Two may be done at the same moment. Each has to see what the other one chose.
    flushSync(() => {
      setCreating((all) => all.filter((one) => one !== plain(name)));
      setProblem(failure);
      if (item === undefined) return;
      const added = item;
      setMade((all) => [...all, added]);
      latest.current(added, { untouched: startedAt === turn.current, leaving: leaving.current });
    });
  }

  return {
    text,
    query,
    list: (action ? [...list, action] : list) as readonly Item[],
    action,
    searching,
    waiting,
    problem: problem || (searching ? "" : error),
    note: tooShort ? `Type at least ${minLetters} letters.` : error ? "Searching…" : "",
    isRemote: Boolean(search),
    /** The list is what the server found, and not the options before typing. */
    isAnswer: Boolean(answer?.query),
    settled,
    type,
    reset,
    start,
    run: (chosenAction: OptionAction) => (chosenAction.kind === "retry" ? ask(query) : create(query)),
    /** Keeps the list open once while something is saved, so that people see it when that fails. */
    holdOpen(reason: string) {
      if (!creating.length || leaving.current || reason === "item-press" || reason === "imperative-action") return false;
      leaving.current = true;
      return true;
    },
    /** While the list is older than the text, Enter only picks an option that has the text in it. */
    onKeyDown(event: Parameters<NonNullable<Combobox.Input.Props["onKeyDown"]>>[0]) {
      if (event.key !== "Enter" || event.nativeEvent.isComposing || (settled && !tooShort)) return;
      const highlighted = event.currentTarget.getAttribute("aria-activedescendant");
      const option = highlighted && document.getElementById(highlighted);
      const words = option && plain(option.textContent);
      // Its name has to have the text in it. An email address below the name does not count.
      if (words && list.some((item) => plain(getLabel(item)).includes(plain(query)) && words.includes(plain(getLabel(item))))) return;
      event.preventDefault();
      event.preventBaseUIHandler();
    },
  };
}

export type OptionSearch = Omit<ReturnType<typeof useOptionSearch>, "list">;

interface OptionMessageProps {
  options: OptionSearch;
  hint?: ReactNode;
  empty: ReactNode;
}

/** The line above the options: a hint, what is going on, or what went wrong. */
export function OptionMessage({ options, hint = options.isRemote ? "Type to search." : "Type a name to create it.", empty }: OptionMessageProps) {
  const { problem, note, waiting, query, searching, settled, action } = options;
  const count = Combobox.useFilteredItems<unknown>().filter((item) => !(item instanceof OptionAction)).length;
  const line = problem || note || (count > 0 ? null : waiting ? "Searching…" : query ? empty : hint);
  const results = options.isRemote && query ? `${count} ${count === 1 ? "result" : "results"}` : null;
  const words = action?.busy ? action.label : (line ?? (searching || !settled ? "Searching…" : results));

  // Said when it has not changed for a moment, so nobody hears it on every key.
  const [said, setSaid] = useState<ReactNode>(null);
  useEffect(() => {
    const timer = setTimeout(() => setSaid(words), 600);
    return () => clearTimeout(timer);
  }, [words]);

  return (
    <>
      {line && (
        <div data-slot="option-message" className={cn("px-3.5 pt-2.5 pb-2 text-base text-pretty text-muted-foreground sm:text-sm", problem && "text-destructive")}>
          {line}
        </div>
      )}
      <div role="status" className="sr-only">
        {said}
      </div>
      {/* Without this part, Escape in an empty list would also close the dialog around it. */}
      <Combobox.Empty />
    </>
  );
}

const icons = {
  create: "M12 5v14M5 12h14",
  retry: "M21 12a9 9 0 1 1-9-9c2.5 0 4.9 1 6.7 2.7L21 8M21 3v5h-5",
};

export function OptionActionItem({ action, value }: { action: OptionAction; value: unknown }) {
  return (
    <Combobox.Item
      value={value}
      disabled={action.locked}
      data-slot="option-action"
      className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-base pointer-coarse:min-h-11 font-medium outline-hidden select-none data-disabled:cursor-default data-highlighted:bg-accent data-highlighted:text-accent-foreground sm:text-sm"
    >
      <BusyIcon busy={action.busy} path={icons[action.kind]} />
      <span className="min-w-0 truncate">{action.label}</span>
    </Combobox.Item>
  );
}

/** An icon that turns into a spinner. It waits a moment first, so fast work shows nothing. */
export function BusyIcon({ busy, path }: { busy: boolean; path: string }) {
  const svg = "col-start-1 row-start-1 size-4 transition-opacity duration-150 motion-reduce:transition-none";
  return (
    <span className="grid shrink-0" aria-hidden="true">
      {[path, "M21 12a9 9 0 1 1-6.2-8.6"].map((one, index) => (
        <svg
          key={index}
          className={cn(svg, busy === (index === 1) ? "opacity-100" : "opacity-0", busy && "delay-200", busy && index === 1 && "animate-spin motion-reduce:[animation-duration:3s]")}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={one} />
        </svg>
      ))}
    </span>
  );
}

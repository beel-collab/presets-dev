"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { EmptyState } from "@/components/presets/empty-state";
import { KnowledgeAdd } from "@/components/presets/knowledge-base-add";
import { createLine, type KnowledgeServer, type KnowledgeSource, nameOfNote, type Passage, type ReadOptions, ReadError, readAddresses, shortAddress } from "@/components/presets/knowledge-base-parts";
import { type KnowledgeItem, KnowledgeRow } from "@/components/presets/knowledge-base-row";
import { KnowledgeTest, type Test } from "@/components/presets/knowledge-base-test";
import { SearchField } from "@/components/presets/search-field";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface KnowledgeBaseProps {
  /** What the assistant knows. Leave it out while you load. */
  sources?: KnowledgeSource[];
  /** Your four server calls: read, remove, restore and search. */
  server: KnowledgeServer;
  /** Questions people can try with one press. */
  questions?: string[];
  /** A test to show when the page opens. */
  defaultTest?: { question: string; passages: Passage[] };
  /** The types of files people can add. */
  accept?: string;
  /** The largest file, in bytes. */
  maxSize?: number;
  /** Shows gray shapes while you load the sources. */
  loading?: boolean;
  /** Pass it only when loading did not work. */
  onRetry?: () => void;
  locale?: string;
  className?: string;
}

/** Few enough to see at once, so searching would only be in the way. */
const few = 8;
const nothing: KnowledgeSource[] = [];
const shownAtFirst = 12;
const needsHelp = ({ state }: KnowledgeSource) => state === "failed" || state === "outdated";

export function KnowledgeBase({
  sources: first = nothing,
  server: call,
  questions = [],
  defaultTest,
  accept = ".pdf,.docx,.txt,.md,.csv",
  maxSize = 20 * 1024 ** 2,
  loading: isLoading = false,
  onRetry,
  locale = "en-US",
  className,
}: KnowledgeBaseProps) {
  const loading = isLoading || first === nothing;
  // Those that need help come first. They keep their place after that, so nothing jumps while people repair it.
  const sorted = () => first.toSorted((a, b) => Number(needsHelp(b)) - Number(needsHelp(a)));
  const [loaded, setLoaded] = useState(first);
  const [items, setItems] = useState<KnowledgeItem[]>(sorted);
  // A new array with the same sources in it is no news.
  if (loaded !== first && JSON.stringify(loaded) !== JSON.stringify(first)) {
    setLoaded(first);
    // What people just added stays, until it is also in the new list. So does what is being read or was removed right now.
    const busy = new Map(items.filter((item) => item.isRemoved || item.progress !== undefined).map((item) => [item.id, item]));
    setItems([...items.filter((item) => item.isNew && !first.some(({ id }) => id === item.id)), ...sorted().map((item) => busy.get(item.id) ?? item)]);
  }
  const [test, setTest] = useState<Test | undefined>(defaultTest && { ...defaultTest, state: "done", isFirst: true });
  const [words, setWords] = useState("");
  const [showsAll, setShowsAll] = useState(false);
  const [view, setView] = useState<"sources" | "test">("sources");
  const [pointed, setPointed] = useState<string>();
  const [news, setNews] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const running = useRef(new Map<string, AbortController>());
  const files = useRef(new Map<string, File>());
  const removing = useRef(new Map<string, Promise<unknown>>());
  const searching = useRef<AbortController>(null);
  const [inLine] = useState(() => createLine(3));

  useEffect(() => {
    const all = running.current;
    return () => {
      all.forEach((controller) => controller.abort());
      searching.current?.abort();
    };
  }, []);

  const change = (id: string, next: Partial<KnowledgeItem>) => setItems((all) => all.map((item) => (item.id === id ? { ...item, ...next } : item)));

  async function ask(question: string, isAgain = false) {
    searching.current?.abort();
    const mine = new AbortController();
    searching.current = mine;
    // Asking the same again keeps the old passages in sight until the new ones are here.
    setTest((now) => ({ question, passages: isAgain ? (now?.passages ?? []) : [], state: isAgain ? "again" : "searching" }));
    try {
      const passages = await call.search(question, mine.signal);
      if (!mine.signal.aborted) setTest({ question, passages, state: "done" });
    } catch {
      if (!mine.signal.aborted) setTest({ question, passages: [], state: "failed" });
    }
  }

  /** The sources changed, so the open question can have other passages now. */
  const asked = useRef(test?.question);
  useEffect(() => {
    asked.current = test?.question;
  });
  const askAgain = () => asked.current && void ask(asked.current, true);

  async function read(item: KnowledgeItem, options: Pick<ReadOptions, "file" | "password"> = {}) {
    running.current.get(item.id)?.abort();
    const mine = new AbortController();
    running.current.set(item.id, mine);
    if (options.file) files.current.set(item.id, options.file);
    const { signal } = mine;
    change(item.id, { ...item, state: "reading", progress: undefined, problem: undefined, isRemoved: false, before: item.passages ? item : undefined });
    try {
      const result = await inLine(async () => {
        signal.throwIfAborted();
        change(item.id, { progress: 0 });
        return call.read(item, { file: files.current.get(item.id), ...options, signal, onProgress: (progress) => !signal.aborted && change(item.id, { progress }) });
      });
      if (signal.aborted) return;
      change(item.id, { state: "ready", needs: undefined, readAt: undefined, progress: undefined, ...result });
      setNews(`${result.name ?? item.name} is ready.`);
      askAgain();
    } catch (error) {
      if (signal.aborted) return;
      const problem = error instanceof ReadError ? error.message : "Reading it did not work. Check your connection.";
      const needs = error instanceof ReadError ? error.needs : undefined;
      // What was read before is still in use.
      change(item.id, { progress: undefined, problem: item.passages ? `${problem} The old text is still in use.` : problem, state: item.passages ? "outdated" : "failed", needs });
      setNews(`${item.name}: ${problem}`);
    }
  }

  function add(more: (Pick<KnowledgeSource, "kind" | "name"> & Partial<KnowledgeSource> & { file?: File })[]) {
    const added = more.map(({ file, ...source }) => ({ file, item: { ...source, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, state: "reading" as const, passages: 0, isNew: true } }));
    setItems((all) => [...added.map(({ item }) => item), ...all]);
    setWords("");
    for (const { item, file } of added) void read(item, { file });
  }

  /** Takes what is in the box: addresses or a note. Returns what is wrong with it. */
  function addText(text: string) {
    const urls = readAddresses(text);
    if (urls.length === 0) return add([{ kind: "note", name: nameOfNote(text), text: text.trim() }]);
    const known = new Set(items.filter(({ isRemoved }) => !isRemoved).map(({ url }) => url && shortAddress(url)));
    const fresh = urls.filter((url) => !known.has(shortAddress(url)));
    if (fresh.length === 0) return urls.length === 1 ? "This page is already here." : "These pages are already here.";
    add(fresh.map((url) => ({ kind: "page", name: shortAddress(url), url })));
  }

  async function remove(item: KnowledgeItem) {
    running.current.get(item.id)?.abort();
    change(item.id, { isRemoved: true });
    const work = (async () => call.remove(item))();
    removing.current.set(item.id, work);
    try {
      await work;
      askAgain();
    } catch {
      // After Undo it is back already, and there is nothing to say.
      if (removing.current.get(item.id) !== work) return;
      flushSync(() => change(item.id, { isRemoved: false, problem: "It could not be removed. Try again." }));
      if (document.activeElement === document.body) focusRow(item.id);
    }
  }

  async function undo(item: KnowledgeItem) {
    flushSync(() => change(item.id, { isRemoved: false }));
    focusRow(item.id);
    const work = removing.current.get(item.id);
    removing.current.delete(item.id);
    // Undo can be quicker than the server. Removing has to be over before it comes back.
    const wasRemoved = await work?.then(
      () => true,
      () => false,
    );
    // It was removed before it was ready, so it starts again.
    if (item.state === "reading") return read({ ...item, ...item.before });
    if (wasRemoved === false) return;
    try {
      await call.restore(item);
      askAgain();
    } catch {
      change(item.id, { isRemoved: true });
      setNews(`${item.name} could not be brought back.`);
    }
  }

  function cancel(item: KnowledgeItem) {
    running.current.get(item.id)?.abort();
    if (!item.before) return void remove(item);
    flushSync(() => change(item.id, { ...item.before, progress: undefined, before: undefined }));
    focusRow(item.id);
  }

  const focusRow = (id: string) => root.current?.querySelector<HTMLElement>(`[data-source="${CSS.escape(id)}"] [data-menu]`)?.focus();

  /** From a passage to its source in the list. */
  function show(id: string) {
    flushSync(() => {
      setWords("");
      setShowsAll(true);
      setView("sources");
    });
    const row = root.current?.querySelector<HTMLElement>(`[data-source="${CSS.escape(id)}"]`);
    row?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    row?.focus({ preventScroll: true });
  }

  if (loading || onRetry) return <Without onRetry={onRetry} className={className} />;

  const kept = items.filter(({ isRemoved }) => !isRemoved);
  const broken = kept.filter(needsHelp).length;
  const total = kept.reduce((sum, { passages }) => sum + passages, 0);
  const search = words.trim().toLowerCase();
  const found = items.filter(({ name, url = "", text = "" }) => `${name} ${url} ${text}`.toLowerCase().includes(search));
  const shown = showsAll || search ? found : found.slice(0, shownAtFirst + items.filter(({ isNew }) => isNew).length);
  const passages = test?.passages.filter(({ source }) => kept.some(({ id }) => id === source)) ?? [];

  return (
    <div ref={root} className={cn("@container w-full max-w-5xl text-sm", className)}>
      <h2 ref={title} tabIndex={-1} className="text-xl leading-7 font-semibold outline-none">
        What the assistant knows
      </h2>
      <p className="mt-0.5 text-pretty text-muted-foreground tabular-nums">
        {kept.length === 0 ? "Nothing yet. It answers only from what you add here." : `${count(kept.length, "source")} with ${count(total, "passage")}. `}
        {broken > 0 && `${broken} ${broken === 1 ? "needs" : "need"} your help.`}
      </p>
      <p role="status" className="sr-only">
        {news}
      </p>
      <SegmentedControl
        aria-label="Show"
        value={view}
        onValueChange={setView}
        options={[
          { value: "sources", label: "Sources" },
          { value: "test", label: "Test" },
        ]}
        className="mt-4 h-11 w-full @3xl:hidden"
      />
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-6 @3xl:mt-6 @3xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className={cn("min-w-0", view !== "sources" && "@max-3xl:hidden")}>
          <KnowledgeAdd accept={accept} maxSize={maxSize} locale={locale} onFiles={(list) => add(list.map((file) => ({ kind: "file", name: file.name, size: file.size, file })))} onText={addText} />
          {items.length > few && <SearchField aria-label="Search the sources" placeholder="Search the sources" value={words} onValueChange={setWords} className="mt-4" />}
          {items.length === 0 ? (
            <EmptyState title="No sources yet" description="Add your prices, your opening hours or your most asked questions first." />
          ) : found.length === 0 ? (
            <EmptyState
              kind="no-results"
              title={`No source with “${words.trim()}”`}
              description="This looks only at names, addresses and notes. To look inside, test a question."
              action={
                <Button variant="secondary" onClick={() => setWords("")}>
                  Show all sources
                </Button>
              }
            />
          ) : (
            <ul aria-label="Sources" className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-px">
              {shown.map((item) => (
                <KnowledgeRow
                  key={item.id}
                  item={item}
                  numbers={passages.flatMap(({ source }, index) => (source === item.id ? [index + 1] : []))}
                  isPointed={pointed === item.id}
                  locale={locale}
                  accept={accept}
                  onRead={(options) => read(item, options)}
                  onReplace={(file) => read({ ...item, name: file.name, size: file.size }, { file })}
                  onEdit={(text) => read({ ...item, name: nameOfNote(text), text: text.trim() })}
                  onRemove={() => remove(item)}
                  onUndo={() => undo(item)}
                  onCancel={() => cancel(item)}
                />
              ))}
            </ul>
          )}
          {shown.length < found.length && (
            <Button
              variant="secondary"
              className="mt-3 w-full"
              onClick={() => {
                const next = found[shown.length].id;
                flushSync(() => setShowsAll(true));
                focusRow(next);
              }}
            >
              Show all {found.length}
            </Button>
          )}
        </div>
        <KnowledgeTest
          test={test && { ...test, passages }}
          items={kept}
          questions={questions}
          onAsk={ask}
          onAnswer={(question, answer) => add([{ kind: "note", name: question, text: `${question}\n${answer.trim()}` }])}
          onRead={(item) => read(item)}
          onShow={show}
          onPoint={setPointed}
          className={cn("@3xl:sticky @3xl:top-4", view !== "test" && "@max-3xl:hidden")}
        />
      </div>
    </div>
  );
}

const count = (amount: number, word: string) => `${amount} ${word}${amount === 1 ? "" : "s"}`;

function Without({ onRetry, className }: Pick<KnowledgeBaseProps, "onRetry" | "className">) {
  return (
    <div className={cn("w-full max-w-5xl text-sm", className)}>
      <h2 className="text-xl leading-7 font-semibold">What the assistant knows</h2>
      {onRetry ? (
        <EmptyState
          kind="error"
          title="The sources did not load"
          description="The assistant still has them. Only this page did not get the list."
          action={
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          }
        />
      ) : (
        <>
          <p role="status" className="sr-only">
            Loading the sources
          </p>
          <div aria-hidden="true">
            <Skeleton className="mt-6 h-28 rounded-xl" />
            {[40, 28, 36, 32].map((width) => (
              <div key={width} className="flex h-18 items-center gap-3.5 border-b">
                <Skeleton className="size-10 rounded-lg" />
                <div className="grid flex-1 gap-2.5">
                  <Skeleton className="h-3" style={{ width: `${width}%` }} />
                  <Skeleton className="h-2.5 w-36" />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

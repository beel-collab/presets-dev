"use client";

import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AppSidebar, type AppSidebarFrame } from "@/components/presets/app-sidebar";
import { Button } from "@/components/presets/button";
import { ContactsAdd, type NewContact } from "@/components/presets/contacts-add";
import { ContactIcon } from "@/components/presets/contacts-fields";
import { ContactsList, type ContactsListHandle } from "@/components/presets/contacts-list";
import { ContactsMerge, mergeContacts } from "@/components/presets/contacts-merge";
import type { NextIdea } from "@/components/presets/contacts-next";
import { ContactsPerson } from "@/components/presets/contacts-person";
import { type Contact, type ContactChange, dayWriter, findDoubles, newId, pairKey, type SaveContacts, searchContacts, useContacts, useIsWide } from "@/components/presets/contacts-state";
import { EmptyState } from "@/components/presets/empty-state";
import { SearchField } from "@/components/presets/search-field";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";
import { toast } from "@/components/presets/toast";
import { cn } from "@/lib/utils";

type View = "all" | "due" | "none";

export interface ContactsProps extends AppSidebarFrame {
  /** The people to start with. They are read once, when loading is over. Leave them out while you load. */
  contacts?: Contact[];
  /** Today, as "2026-03-11". */
  today: string;
  /** The names of everybody who can take care of a customer, also the one who is signed in. */
  colleagues: string[];
  /** The id of who is open at first. Without it, that is the first one in the list. */
  defaultSelected?: string;
  /** What your team often does next, and in how many days. They stand under the question what comes next. */
  nextIdeas?: NextIdea[];
  loading?: boolean;
  /** Shows a message with a button to try again. */
  onRetry?: () => void;
  onSave: SaveContacts;
  /** The ids of pairs that people said are not the same. */
  different?: [string, string][];
  /** Saves that these two are not the same person. Throw an error when it did not work. Without it, there is no “Keep both”. */
  onKeepBoth?: (ids: [string, string]) => Promise<unknown>;
  locale?: string;
}

/** First the ones with something to do, the earliest on top. Then the others by name. */
const byNext = (a: Contact, b: Contact) => (a.next?.due ?? "9999").localeCompare(b.next?.due ?? "9999") || a.name.localeCompare(b.name);

const keyOf = ([a, b]: [Contact, Contact]) => pairKey([a.id, b.id]);
const none: [string, string][] = [];
const usualIdeas: NextIdea[] = [
  { text: "Call again", days: 3 },
  { text: "Send an offer", days: 1 },
  { text: "Check in", days: 14 },
];

/** The customers, and beside the list everything about one of them. */
export function Contacts({
  contacts: start,
  today,
  colleagues,
  defaultSelected = "",
  nextIdeas = usualIdeas,
  loading: isLoading = false,
  onRetry,
  onSave,
  different = none,
  onKeepBoth,
  locale = "en-US",
  ...frame
}: ContactsProps) {
  const loading = isLoading || (!start && !onRetry);
  const me = frame.user.name;
  const { contacts, apply, undo, canUndo } = useContacts(start ?? [], isLoading || !start, onSave);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<View>("all");
  /** Who is open. `index` is their place in the list, also after they left it. */
  const [selected, setSelected] = useState({ id: defaultSelected, index: 0 });
  /** On phones: the person covers the list. */
  const [isPersonOpen, setIsPersonOpen] = useState(false);
  const [askFor, setAskFor] = useState<string>();
  const [adding, setAdding] = useState<{ name: string }>();
  const [merging, setMerging] = useState<string>();
  /** Pairs that people just said are not the same. */
  const [keptBoth, setKeptBoth] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const list = useRef<ContactsListHandle>(null);
  const isWide = useIsWide(root, 720) ?? true;
  const days = useMemo(() => dayWriter(today, locale), [today, locale]);
  const numbers = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  // Typing stays quick, and the list follows as fast as it can.
  const words = useDeferredValue(search);
  const sorted = useMemo(() => [...contacts].sort(byNext), [contacts]);
  const isDue = (contact: Contact) => contact.next !== undefined && contact.next.due <= today;
  const shown = useMemo(() => {
    const inView = view === "all" ? sorted : sorted.filter((contact) => (view === "due" ? contact.next && contact.next.due <= today : !contact.next));
    return searchContacts(inView, words);
  }, [sorted, view, words, today]);
  const pairs = useMemo(() => {
    const apart = new Set([...keptBoth, ...different.map(pairKey)]);
    return findDoubles(contacts).filter(([a, b]) => !apart.has(pairKey([a.id, b.id])));
  }, [contacts, keptBoth, different]);

  const person = contacts.find(({ id }) => id === selected.id) ?? (isWide ? shown[0] : undefined);
  const found = shown.findIndex(({ id }) => id === person?.id);
  const index = found >= 0 ? found : Math.min(selected.index, Math.max(shown.length - 1, 0));
  const covers = !isWide && isPersonOpen && person !== undefined;
  const pair = pairs.find((one) => keyOf(one) === merging);
  const count = (number: number) => (loading || onRetry ? "" : ` ${numbers.format(number)}`);

  // On phones the person comes over the list and gets the focus. Going back returns it.
  const wasCovered = useRef(false);
  useLayoutEffect(() => {
    if (wasCovered.current === covers) return;
    wasCovered.current = covers;
    if (!covers) list.current?.focus();
    else if (document.activeElement?.id !== "contacts-next") heading.current?.focus();
  }, [covers]);

  function select(contact: Contact) {
    const at = shown.findIndex(({ id }) => id === contact.id);
    setSelected({ id: contact.id, index: Math.max(at, 0) });
    setAskFor(undefined);
  }

  /** Shows a person who may not be in the list right now. */
  function show(contact: Contact) {
    setSearch("");
    setView("all");
    setSelected({ id: contact.id, index: 0 });
    setIsPersonOpen(true);
    requestAnimationFrame(() => list.current?.reveal([...contacts.filter(({ id }) => id !== contact.id), contact].sort(byNext).findIndex(({ id }) => id === contact.id)));
  }

  function change(next: ContactChange, hasUndo = false) {
    setMessage(next.text);
    apply(next);
    if (hasUndo) toast(next.text, { action: { label: "Undo", onClick: () => goBack(next) } });
  }

  function goBack(step = canUndo) {
    const done = undo(step);
    if (!done) return;
    setMessage(`Undone: ${done.text}`);
    const [first] = done.before;
    if (first) setSelected((now) => ({ ...now, id: first.id }));
    // What had the focus may be gone now.
    requestAnimationFrame(() => document.activeElement === document.body && (isWide || !isPersonOpen ? list.current?.focus() : heading.current?.focus()));
  }

  function add(draft: NewContact) {
    const contact: Contact = { ...draft, id: newId(), job: "", place: "", owner: me, deals: [], history: [] };
    change({ before: [], after: [contact], text: `Added ${contact.name}` });
    setAdding(undefined);
    show(contact);
    setAskFor(contact.id);
  }

  async function keepBoth([a, b]: [Contact, Contact]) {
    const key = keyOf([a, b]);
    setKeptBoth((all) => [...all, key]);
    setMerging(pairs.map(keyOf).find((other) => other !== key));
    try {
      await onKeepBoth?.([a.id, b.id]);
    } catch {
      setKeptBoth((all) => all.filter((other) => other !== key));
      toast(`Not saved: ${a.name} and ${b.name} are not the same`, { type: "error", description: "They are in the list of doubles again.", action: { label: "Try again", onClick: () => keepBoth([a, b]) } });
    }
  }

  function remove(contact: Contact) {
    const next = shown[index + 1] ?? shown[index - 1];
    change({ before: [contact], after: [], text: `Deleted ${contact.name}` }, true);
    if (next) setSelected({ id: next.id, index });
    setIsPersonOpen(false);
    list.current?.focus();
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.key.toLowerCase() !== "z") return;
      // In a text, these keys undo the typing.
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, [role=dialog]")) return;
      event.preventDefault();
      goBack();
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  });

  const hasNobody = contacts.length === 0 && !loading;

  return (
    <AppSidebar defaultNarrow {...frame}>
      {/* The top bar of the small layout is 3.5rem high. */}
      <div ref={root} className="relative h-[calc(100dvh-3.5rem)] overflow-hidden @4xl:h-dvh">
        {onRetry && !loading ? (
          <div className="grid h-full place-content-center">
            <h1 className="sr-only">Customers</h1>
            <EmptyState kind="error" as="h2" title="The customers did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} />
          </div>
        ) : (
          <div className={cn("grid h-full", isWide && "grid-cols-[20rem_minmax(0,1fr)]")}>
            <div inert={covers} className={cn("flex min-h-0 min-w-0 flex-col", isWide && "border-r")}>
              <div className="flex shrink-0 flex-col gap-3 px-4 pt-3 pb-3 @4xl:pt-4">
                <div className="flex h-9 items-center justify-between gap-2">
                  <h1 className="truncate text-lg font-semibold tracking-tight">
                    Customers
                    <span className="ml-2 text-sm font-normal tracking-normal text-muted-foreground tabular-nums">{count(contacts.length)}</span>
                  </h1>
                  <Button variant="secondary" size="icon" aria-label="New customer" title="New customer" disabled={loading} onClick={() => setAdding({ name: "" })} className="pointer-coarse:size-11">
                    <ContactIcon path="M12 5v14M5 12h14" />
                  </Button>
                </div>
                <SearchField
                  aria-label="Search customers"
                  placeholder="Name, company, phone"
                  value={search}
                  onValueChange={setSearch}
                  onKeyDown={(event) => {
                    if ((event.key !== "ArrowDown" && event.key !== "Enter") || !shown.length) return;
                    event.preventDefault();
                    select(shown[0]);
                    list.current?.reveal(0);
                    if (event.key === "Enter" && !isWide) setIsPersonOpen(true);
                    else list.current?.focus();
                  }}
                />
                <SegmentedControl<View>
                  aria-label="Which customers"
                  value={view}
                  onValueChange={(next) => {
                    setView(next);
                    list.current?.reveal(0);
                  }}
                  options={[
                    { value: "all", label: "All" },
                    { value: "due", label: `To do${count(contacts.filter(isDue).length)}` },
                    { value: "none", label: "No plan" },
                  ]}
                  className="w-full"
                />
                {pairs.length > 0 && !loading && (
                  <button
                    type="button"
                    data-doubles
                    onClick={() => setMerging(keyOf(pairs[0]))}
                    className="-mb-1 flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded-(--radius-button) bg-yellow-soft px-3 text-left text-sm text-yellow-ink outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:min-h-11"
                  >
                    {pairs.length === 1 ? "1 person may be here twice" : `${pairs.length} people may be here twice`}
                    <span className="font-semibold underline underline-offset-3">Look</span>
                  </button>
                )}
              </div>
              <ContactsList
                ref={list}
                contacts={shown}
                selected={person?.id}
                index={index}
                today={today}
                days={days}
                loading={loading}
                isWide={isWide}
                onSelect={select}
                onOpen={() => (isWide ? heading.current?.focus({ preventScroll: true }) : setIsPersonOpen(true))}
              >
                {hasNobody ? (
                  <EmptyState as="h2" title="No customers yet" description="Add the first person you sell to." action={<Button onClick={() => setAdding({ name: "" })}>New customer</Button>} />
                ) : (
                  <EmptyState
                    kind="no-results"
                    as="h2"
                    title={search ? `Nobody found for “${search}”` : view === "due" ? "Nothing to do today" : "Everybody has a plan"}
                    action={
                      search ? (
                        <Button variant="secondary" onClick={() => setAdding({ name: search })}>
                          Add as a new customer
                        </Button>
                      ) : undefined
                    }
                  />
                )}
              </ContactsList>
              <p role="status" className="sr-only">
                {words ? `${numbers.format(shown.length)} found` : ""}
              </p>
            </div>

            {(isWide || covers) && (
              <div
                onKeyDown={(event) => {
                  // Menus are drawn somewhere else, but their keys arrive here too.
                  if (event.key !== "Escape" || !event.currentTarget.contains(event.target as Node)) return;
                  if (isWide) list.current?.focus();
                  else setIsPersonOpen(false);
                }}
                className={cn("min-h-0 min-w-0 overflow-y-auto overscroll-contain bg-background", covers && "absolute inset-0 z-10 transition-transform duration-260 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-x-full")}
              >
                {loading ? (
                  <PersonSkeleton />
                ) : (
                  person && (
                    <ContactsPerson
                      key={person.id}
                      contact={person}
                      heading={heading}
                      me={me}
                      colleagues={colleagues}
                      today={today}
                      nextIdeas={nextIdeas}
                      days={days}
                      locale={locale}
                      isDouble={pairs.some((one) => one.includes(person))}
                      startsAsking={askFor === person.id}
                      onBack={covers ? () => setIsPersonOpen(false) : undefined}
                      onChange={(after, text, hasUndo) => change({ before: [person], after: [after], text }, hasUndo)}
                      onMerge={() => {
                        const own = pairs.find((one) => one.includes(person));
                        if (own) setMerging(keyOf(own));
                      }}
                      onDelete={() => remove(person)}
                    />
                  )
                )}
              </div>
            )}
          </div>
        )}
        <p role="status" className="sr-only">
          {message}
        </p>
      </div>

      <ContactsAdd
        open={adding !== undefined}
        startName={adding?.name ?? ""}
        contacts={contacts}
        onAdd={add}
        onShow={(contact) => {
          setAdding(undefined);
          show(contact);
        }}
        onClose={() => setAdding(undefined)}
        focusAfter={() => (askFor && document.querySelector<HTMLElement>("#contacts-next")) || (isPersonOpen ? heading.current : null)}
      />
      <ContactsMerge
        pair={pair}
        left={pairs.length}
        onMerge={(both, choices) => {
          const merged = mergeContacts(both, choices, today, me);
          change({ before: both, after: [merged], text: `Merged ${both[0].name} and ${both[1].name}` }, true);
          setSelected((now) => ({ ...now, id: merged.id }));
          setMerging(pairs.map(keyOf).find((key) => key !== keyOf(both)));
        }}
        onKeepBoth={onKeepBoth && keepBoth}
        onClose={() => setMerging(undefined)}
        focusAfter={() => root.current?.querySelector<HTMLElement>("[data-doubles]") ?? root.current?.querySelector<HTMLElement>("[role=listbox]") ?? null}
      />
    </AppSidebar>
  );
}

function PersonSkeleton() {
  return (
    <div className="px-8 pt-7">
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="w-40" />
          <Skeleton className="h-3 w-28" />
        </div>
      </div>
      <Skeleton className="mt-6 h-18 max-w-xl rounded-xl" />
      <Skeleton className="mt-8 h-24 max-w-xl rounded-xl" />
    </div>
  );
}

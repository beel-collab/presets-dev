"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { ConfirmButton } from "@/components/presets/confirm-button";
import { Dialog } from "@/components/presets/dialog";
import { EmptyState } from "@/components/presets/empty-state";
import { type Environment, NewVariable, type Values } from "@/components/presets/env-variables-editor";
import { type EnvFile, readEnvFile } from "@/components/presets/env-variables-file";
import { PasteDialog } from "@/components/presets/env-variables-paste";
import { ReviewDialog, type VariableChange } from "@/components/presets/env-variables-review";
import { VariableRow } from "@/components/presets/env-variables-row";
import { SearchField } from "@/components/presets/search-field";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

const noVariables: Variable[] = [];
const noEnvironments: Environment[] = [];

export interface Variable {
  name: string;
  values: Values;
}

export interface EnvVariablesProps {
  /** Leave it out while you load. */
  variables?: Variable[];
  /** Two to four. Leave it out while you load. */
  environments?: Environment[];
  /** Shows gray shapes, also when variables or environments are missing. */
  loading?: boolean;
  /** Saves all changes or none. Throw an error when it did not work. */
  onSave: (changes: VariableChange[]) => Promise<unknown>;
}

const same = (one: Values | null, other: Values | null, environments: Environment[]) =>
  Boolean(one) === Boolean(other) && environments.every(({ id }) => one?.[id] === other?.[id]);

/** A variable that is set nowhere is the same as no variable. */
const isSet = (values: Values | null) => values !== null && Object.values(values).some((value) => value !== undefined);

export function EnvVariables({ variables: given, environments: givenEnvironments, loading: isLoading, onSave }: EnvVariablesProps) {
  const variables = given ?? noVariables;
  const environments = givenEnvironments ?? noEnvironments;
  const loading = isLoading || !given || !givenEnvironments;
  const [loaded, setLoaded] = useState(variables);
  const [saved, setSaved] = useState(variables);
  // New ones from outside. What people are changing stays as it is, and the same ones in a new list do not undo a save.
  if (loaded !== variables) {
    setLoaded(variables);
    if (JSON.stringify(loaded) !== JSON.stringify(variables)) setSaved(variables);
  }
  /** What is different from the saved list. null means removed. */
  const [edits, setEdits] = useState<Record<string, Values | null>>({});
  const [search, setSearch] = useState("");
  const [onlyGaps, setOnlyGaps] = useState(false);
  const [adding, setAdding] = useState(false);
  /** A new number for each time it opens, so it starts empty. */
  const [paste, setPaste] = useState({ open: false, text: "", count: 0 });
  const [review, setReview] = useState<"closed" | "open" | "saving" | "failed">("closed");
  const [reviewed, setReviewed] = useState<VariableChange[]>([]);
  const [message, setMessage] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const reviewButton = useRef<HTMLButtonElement>(null);

  const before = new Map(saved.map(({ name, values }) => [name, values]));
  const names = [...Object.keys(edits).filter((name) => !before.has(name)), ...before.keys()];
  const valuesOf = (name: string) => (Object.hasOwn(edits, name) ? edits[name] : (before.get(name) ?? null));
  const changes: VariableChange[] = names
    .map((name) => ({ name, before: before.get(name) ?? null, after: isSet(valuesOf(name)) ? valuesOf(name) : null }))
    .filter((change) => !same(change.before, change.after, environments));
  const gaps = (name: string) => {
    const values = valuesOf(name);
    return values ? environments.filter(({ id }) => values[id] === undefined) : [];
  };
  const withGaps = names.filter((name) => gaps(name).length > 0).length;
  const shown = names.filter((name) => name.toLowerCase().includes(search.trim().toLowerCase()) && (!onlyGaps || gaps(name).length > 0));

  const edit = (name: string, values: Values | null) => setEdits((all) => ({ ...all, [name]: values }));
  const forget = (names: string[]) => setEdits((all) => Object.fromEntries(Object.entries(all).filter(([name]) => !names.includes(name))));

  const openPaste = (text: string) => setPaste(({ count }) => ({ open: true, text, count: count + 1 }));

  // A whole file can be pasted anywhere on the page, but never instead of a paste into a field.
  useEffect(() => {
    if (loading) return;
    function onPaste(event: ClipboardEvent) {
      const target = event.target as Element;
      const text = event.clipboardData?.getData("text/plain") ?? "";
      if (target.closest("textarea, [contenteditable], [role=dialog]") || (target.matches("input") && !text.includes("\n"))) return;
      if (readEnvFile(text).found.length === 0) return;
      event.preventDefault();
      openPaste(text);
    }
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [loading]);

  function useFile(found: EnvFile["found"], ids: string[]) {
    const values = found.map(({ name, value }) => [name, { ...valuesOf(name), ...Object.fromEntries(ids.map((id) => [id, value])) }]);
    setEdits((all) => Object.fromEntries([...Object.entries(all), ...values]));
    setPaste((now) => ({ ...now, open: false }));
    setSearch("");
    setOnlyGaps(false);
  }

  async function save() {
    setReview("saving");
    try {
      await onSave(reviewed);
    } catch {
      return setReview("failed");
    }
    // Only what was saved. The rest of the list can be newer by now.
    setSaved((all) => {
      const others = all.filter(({ name }) => !reviewed.some((change) => change.name === name));
      return [...others, ...reviewed.flatMap(({ name, after }) => (after ? { name, values: after } : []))].sort((a, b) => a.name.localeCompare(b.name));
    });
    setEdits({});
    setReview("closed");
    setMessage(`${reviewed.length} ${reviewed.length === 1 ? "change" : "changes"} saved.`);
  }

  function discard() {
    title.current?.focus();
    setEdits({});
    setMessage("Your changes are gone.");
  }

  return (
    <Card className="@container w-full max-w-4xl gap-0 overflow-clip p-0" style={{ "--columns": `minmax(0,1fr) repeat(${environments.length}, minmax(6rem, 8rem)) 1rem` } as CSSProperties}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 p-4 @lg:p-5">
        <div className="mr-auto min-w-0">
          <h2 ref={title} tabIndex={-1} className="text-lg leading-6 font-semibold outline-none">
            Environment variables
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">{loading ? "Loading" : `${names.length} ${names.length === 1 ? "variable" : "variables"}`}</p>
        </div>
        <div className="flex gap-3 @max-lg:w-full @max-lg:*:flex-1">
          <Button variant="secondary" disabled={loading} onClick={() => openPaste("")}>
            Paste .env
          </Button>
          <Button ref={addButton} disabled={loading || adding} focusableWhenDisabled={adding} onClick={() => setAdding(true)}>
            Add
          </Button>
        </div>
      </div>

      <Collapsible.Root open={adding}>
        <Collapsible.Panel className={cn(panel, "border-t bg-muted/50")}>
          <NewVariable
            environments={environments}
            taken={names}
            onAdd={(name, values) => {
              edit(name, values);
              setAdding(false);
              setMessage(`${name} is added. It is not saved yet.`);
              requestAnimationFrame(() => addButton.current?.focus());
            }}
            onCancel={() => {
              setAdding(false);
              requestAnimationFrame(() => addButton.current?.focus());
            }}
          />
        </Collapsible.Panel>
      </Collapsible.Root>

      {loading ? (
        <div aria-hidden="true" className="divide-y border-t">
          {[24, 32, 28, 20].map((width) => (
            <div key={width} className="flex h-11 items-center gap-8 px-5">
              <Skeleton className="h-3" style={{ width: `${width}%` }} />
              <Skeleton className="ml-auto h-3 w-1/3" />
            </div>
          ))}
        </div>
      ) : names.length === 0 ? (
        <EmptyState className="border-t" title="No variables yet" description="Copy your .env file and paste it anywhere on this page." />
      ) : (
        <>
          {names.length > 6 && (
            <div className="flex flex-wrap items-center gap-3 border-t px-4 py-3 @lg:px-5">
              <SearchField aria-label="Search variables" placeholder="Search" value={search} onValueChange={setSearch} className="min-w-40 flex-1 @lg:max-w-60" />
              {(withGaps > 0 || onlyGaps) && (
                <Button variant={onlyGaps ? "default" : "outline"} size="sm" aria-pressed={onlyGaps} onClick={() => setOnlyGaps(!onlyGaps)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M4 7h16M7 12h10M10 17h4" />
                  </svg>
                  {withGaps} missing a value
                </Button>
              )}
            </div>
          )}
          <div aria-hidden="true" className="hidden h-9 items-center gap-4 border-t bg-muted/60 px-5 text-xs font-medium text-muted-foreground @2xl:grid @2xl:grid-cols-(--columns)">
            <span>Name</span>
            {environments.map(({ id, name }) => (
              <span key={id} className="truncate">
                {name}
              </span>
            ))}
          </div>
          {shown.length > 0 ? (
            <ul className="divide-y border-t">
              {shown.map((name) => (
                <li key={name}>
                  <VariableRow
                    change={{ name, before: before.get(name) ?? null, after: valuesOf(name) }}
                    environments={environments}
                    onChange={(values) => edit(name, values)}
                    onRemove={() => (before.has(name) ? edit(name, null) : forget([name]))}
                    onUndo={() => forget([name])}
                    onGone={() => title.current?.focus()}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              className="border-t"
              kind="no-results"
              title={search ? `Nothing matches “${search.trim()}”` : "Everything is set everywhere"}
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch("");
                    setOnlyGaps(false);
                    title.current?.focus();
                  }}
                >
                  Show all
                </Button>
              }
            />
          )}
        </>
      )}

      {/* It comes up with the first change, and stays in view in a long list. */}
      <Collapsible.Root open={changes.length > 0} className="sticky bottom-0 z-10">
        <Collapsible.Panel className={panel}>
          <div className="flex flex-wrap items-center gap-3 border-t bg-card px-4 py-3 @lg:px-5">
            <p className="mr-auto text-sm tabular-nums">
              {changes.length} unsaved {changes.length === 1 ? "change" : "changes"}
            </p>
            <ConfirmButton action="Discard" done="Discarded" variant="ghost" size="default" onConfirm={discard} />
            <Button
              ref={reviewButton}
              className="@max-md:w-full"
              onClick={() => {
                setReviewed(changes);
                setReview("open");
              }}
            >
              Review and save
            </Button>
          </div>
        </Collapsible.Panel>
      </Collapsible.Root>
      <p role="status" className="sr-only">
        {message}
      </p>

      <Dialog open={paste.open} onOpenChange={(open) => setPaste((now) => ({ ...now, open }))}>
        <PasteDialog key={paste.count} environments={environments} first={paste.text} valuesOf={(name) => valuesOf(name) ?? undefined} onUse={useFile} finalFocus={() => reviewButton.current ?? true} />
      </Dialog>
      <Dialog open={review !== "closed"} onOpenChange={(open) => review !== "saving" && setReview(open ? "open" : "closed")}>
        <ReviewDialog
          changes={reviewed}
          environments={environments}
          saving={review === "saving"}
          failed={review === "failed"}
          onSave={save}
          // After saving, the bar with the button goes away.
          finalFocus={() => (changes.length ? reviewButton.current : title.current)}
        />
      </Dialog>
    </Card>
  );
}

const panel =
  "h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none";

"use client";

import { type ReactNode, useId, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Input } from "@/components/presets/input";
import { cn } from "@/lib/utils";

/** A service people have an account with, and bring a key from. */
export interface KeyProvider {
  id: string;
  name: string;
  /** What the key opens, such as the names of the models. */
  about?: string;
  /** Your drawing or logo. By default the first letter of the name. */
  icon?: ReactNode;
  /** The page of the service where people make a key. */
  keyPage?: string;
  /** How its keys begin, such as "hal_". Finds keys that were pasted at the wrong service. */
  prefix?: string;
}

/** What your server tells about a saved key. Never the key itself. */
export interface ProviderKey {
  /** The last three or four letters. */
  end: string;
  state: "works" | "refused" | "untested";
  /** When it was tested or used, in words, such as "Used 2 minutes ago". */
  note?: string;
  /** Why it was refused, and what helps. */
  problem?: string;
  /** What stops when the key goes away, such as "Support chat and Weekly report". */
  usedFor?: string;
}

const states = {
  works: { variant: "green", sign: "check", text: "Works" },
  refused: { variant: "destructive", sign: "alert", text: "Refused" },
  untested: { variant: "yellow", sign: "clock", text: "Not tested" },
} as const;

/** Takes away what gets copied along: spaces, quotes, and the name in front of the key. */
export const cleanKey = (text: string) =>
  text
    .trim()
    .replace(/^(?:export\s+)?[A-Z][A-Z0-9_]*\s*=\s*/, "")
    .replace(/^Bearer\s+/i, "")
    .replace(/^["'`]+|["'`;,]+$/g, "")
    .replace(/\s+/g, "");

/** The other service a key seems to be from. */
export function findOwner(key: string, provider: KeyProvider, providers: KeyProvider[]) {
  const fits = providers.filter(({ prefix }) => prefix && key.startsWith(prefix)).sort((a, b) => b.prefix!.length - a.prefix!.length);
  return fits.length === 0 || fits.includes(provider) && fits[0].prefix === provider.prefix ? undefined : fits[0];
}

export type RowView = "form" | "asking" | undefined;

interface RowProps {
  provider: KeyProvider;
  providers: KeyProvider[];
  saved?: ProviderKey;
  view: RowView;
  /** What people pasted. */
  text: string;
  onText: (text: string) => void;
  onView: (view: RowView) => void;
  /** Moves the pasted key to the service it is from. */
  onMove: (to: KeyProvider) => void;
  /** Resolve when it worked. An Error says what went wrong. */
  onSave: (key: string) => Promise<unknown>;
  onTest: () => Promise<unknown>;
  onRemove: () => Promise<unknown>;
}

export function ProviderRow({ provider, providers, saved, view, text, onText, onView, onMove, onSave, onTest, onRemove }: RowProps) {
  const id = useId();
  const [busy, setBusy] = useState<"save" | "test" | "remove">();
  const [problem, setProblem] = useState("");
  const { name, about, icon, keyPage } = provider;
  const key = cleanKey(text);
  const owner = view === "form" ? findOwner(key, provider, providers) : undefined;
  const state = saved && states[saved.state];

  async function run(what: NonNullable<typeof busy>, call: () => Promise<unknown>, failed: string) {
    if (busy) return;
    setBusy(what);
    setProblem("");
    try {
      await call();
    } catch (error) {
      // Errors from fetch and from broken code have other names, and their messages are not for people.
      setProblem((error instanceof Error && error.name === "Error" && error.message) || failed);
    }
    setBusy(undefined);
  }
  function show(next: RowView) {
    setProblem("");
    onView(next);
  }

  return (
    <li data-provider={provider.id} tabIndex={-1} aria-label={name} className="px-4 py-4 -outline-offset-2 outline-ring focus-visible:outline-2 @2xl:px-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,14rem)_auto]">
        <div className="flex min-w-0 items-center gap-3.5">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-md border bg-card text-base font-semibold [&_svg]:size-5">
            {icon ?? Array.from(name)[0]}
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold wrap-anywhere">{name}</h3>
            {saved ? (
              <p translate="no" className="font-mono text-xs text-muted-foreground">
                <span className="sr-only">The key ends in </span>
                <span aria-hidden="true">••••&thinsp;</span>
                {saved.end}
              </p>
            ) : (
              about && <p className="text-pretty text-muted-foreground">{about}</p>
            )}
          </div>
        </div>
        {saved && state && (
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground @max-2xl:order-1 @max-2xl:col-span-2 @2xl:flex-col @2xl:items-start">
            {/* The key makes the sign come in again when the answer is new. */}
            <Badge key={`${saved.state}${saved.note}`} variant={state.variant} sign={state.sign} className="transition-[opacity,scale] duration-200 motion-reduce:transition-none starting:scale-90 starting:opacity-0">
              {state.text}
            </Badge>
            {saved.note}
          </div>
        )}
        <div className="flex shrink-0 items-center gap-1 @2xl:col-start-3 @2xl:min-w-28 @2xl:justify-end">
          {saved ? (
            <>
              <Button variant="secondary" size="sm" loading={busy === "test"} disabled={busy !== undefined} aria-label={`Test the key for ${name}`} onClick={() => run("test", onTest, "The test did not work. Try again.")}>
                Test
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button data-first="" variant="ghost" size="icon" className="size-8 text-muted-foreground" disabled={busy !== undefined} focusableWhenDisabled aria-label={`More for ${name}`} />}>
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <circle cx="5" cy="12" r="1.75" />
                    <circle cx="12" cy="12" r="1.75" />
                    <circle cx="19" cy="12" r="1.75" />
                  </svg>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" finalFocus={() => document.getElementById(`${id}input`) ?? document.getElementById(`${id}keep`) ?? true}>
                  <DropdownMenuItem onClick={() => show("form")}>Replace key</DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => show("asking")}>
                    Remove key
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            view !== "form" && (
              <Button data-first="" variant="secondary" size="sm" aria-label={`Add key for ${name}`} onClick={() => show("form")}>
                Add key
              </Button>
            )
          )}
        </div>
      </div>

      {saved?.state === "refused" && view === undefined && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-red-soft py-2.5 ps-4 pe-2.5 text-red-ink">
          <p className="min-w-52 flex-1 text-pretty wrap-anywhere">{saved.problem ?? `${name} did not take this key.`}</p>
          <Button size="sm" onClick={() => show("form")}>
            Replace key
          </Button>
        </div>
      )}

      {view === "form" && (
        <form
          className="mt-4 rounded-lg bg-muted p-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!key) return setProblem("Paste the key first.");
            run("save", () => onSave(key), `${name} could not be reached. Nothing was saved. Try again.`);
          }}
          onKeyDown={(event) => event.key === "Escape" && !busy && show(undefined)}
        >
          <label htmlFor={`${id}input`} className="font-medium">
            {saved ? "New key" : "Key"}
          </label>
          {keyPage && (
            <span className="ms-3 text-muted-foreground">
              <a href={keyPage} target="_blank" rel="noreferrer" className="rounded-sm underline underline-offset-4 outline-ring hover:text-foreground focus-visible:outline-2">
                Make one at {name}
                <span className="sr-only"> (opens a new tab)</span>
              </a>
            </span>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {/* A text field with dots, so the browser does not offer to save it as a password. */}
            <Input
              id={`${id}input`}
              autoFocus
              value={text}
              readOnly={busy === "save"}
              onChange={(event) => {
                setProblem("");
                onText(event.currentTarget.value);
              }}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              data-1p-ignore=""
              data-lpignore="true"
              placeholder={provider.prefix ? `${provider.prefix}…` : "Paste it here"}
              aria-invalid={problem ? true : undefined}
              aria-describedby={`${id}hint`}
              className={cn("min-w-52 flex-1 basis-60 font-mono", text && "[-webkit-text-security:disc]")}
            />
            <Button type="submit" loading={busy === "save"}>
              Test and save
            </Button>
            <Button variant="ghost" disabled={busy === "save"} onClick={() => show(undefined)}>
              Cancel
            </Button>
          </div>
          <div id={`${id}hint`} className="mt-2.5 min-h-5 text-xs text-pretty">
            {problem ? (
              <p role="alert" className="text-destructive">
                {problem}
              </p>
            ) : owner ? (
              <p role="status">
                This looks like a key for {owner.name}.{" "}
                <button type="button" onClick={() => onMove(owner)} className="min-h-6 cursor-pointer rounded-(--radius-button) font-medium underline underline-offset-4 outline-ring focus-visible:outline-2">
                  Use it there
                </button>
              </p>
            ) : (
              <p className="text-muted-foreground tabular-nums">
                {key.length > 8 ? `${key.length} letters, ends in ${key.slice(-4)}.` : saved ? "The old key stays until the new one works." : "We try it once before it is saved. After that nobody can see it again."}
              </p>
            )}
          </div>
        </form>
      )}

      {view === "asking" && saved && (
        <div role="group" aria-label={`Remove the key for ${name}?`} className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg bg-muted p-4">
          <p className="min-w-52 flex-1 text-pretty">
            <span className="font-medium">Remove this key?</span> {saved.usedFor ? `This will stop working: ${saved.usedFor}.` : "Nothing uses it right now."}
          </p>
          <div className="flex gap-2">
            <Button id={`${id}keep`} variant="secondary" size="sm" className="bg-card" disabled={busy === "remove"} onClick={() => show(undefined)}>
              Keep it
            </Button>
            <Button variant="destructive" size="sm" loading={busy === "remove"} onClick={() => run("remove", onRemove, "It was not removed. Try again.")}>
              Remove key
            </Button>
          </div>
        </div>
      )}
      {problem && view !== "form" && (
        <p role="alert" className="mt-3 text-pretty text-destructive">
          {problem}
        </p>
      )}
    </li>
  );
}

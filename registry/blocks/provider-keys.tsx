"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Card } from "@/components/presets/card";
import { type KeyProvider, type ProviderKey, ProviderRow, type RowView } from "@/components/presets/provider-keys-row";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export type { KeyProvider, ProviderKey } from "@/components/presets/provider-keys-row";

export interface ProviderKeysProps {
  /** The services people can bring a key for. */
  providers: KeyProvider[];
  /** What is saved now, by the id of the service. Leave it out while you load. */
  keys?: Record<string, ProviderKey>;
  /** Tries the key at the service and saves it, only when it works. Gives back what is saved now. Throw an Error with a readable message when it was refused. */
  onSave: (provider: string, key: string) => Promise<ProviderKey>;
  /** Tries the saved key again, and gives back what came out. */
  onTest: (provider: string) => Promise<ProviderKey>;
  onRemove: (provider: string) => Promise<unknown>;
  title?: string;
  description?: string;
  className?: string;
}

const none: Record<string, ProviderKey> = {};

/** Keys people bring from their own accounts at AI services: add, test, replace and remove. A saved key is never shown again. */
export function ProviderKeys({
  providers,
  keys: given,
  onSave,
  onTest,
  onRemove,
  title = "Your keys for AI services",
  description = "The services send the bill to you. A saved key is never shown again, not even to you.",
  className,
}: ProviderKeysProps) {
  const first = given ?? none;
  const [loaded, setLoaded] = useState(first);
  const [keys, setKeys] = useState(first);
  if (loaded !== first) {
    setLoaded(first);
    // The same keys in a new object do not undo what people changed since.
    if (JSON.stringify(loaded) !== JSON.stringify(first)) setKeys(first);
  }
  /** Only one row is open at a time, so a pasted key is in one place. */
  const [open, setOpen] = useState<{ id: string; view: RowView; text: string }>();
  const [news, setNews] = useState("");
  const list = useRef<HTMLUListElement>(null);

  const rowOf = (id: string) => list.current?.querySelector<HTMLElement>(`[data-provider="${CSS.escape(id)}"]`);
  /** The button that was pressed is gone, so the focus goes to the first button of the row. */
  const back = (id: string) => (rowOf(id)?.querySelector<HTMLElement>("[data-first]") ?? rowOf(id))?.focus();
  const set = (id: string, key: ProviderKey) => setKeys((now) => ({ ...now, [id]: key }));

  return (
    <Card data-slot="provider-keys" aria-busy={!given || undefined} className={cn("@container w-full max-w-4xl gap-0 overflow-clip p-0 text-sm", className)}>
      <header className="p-4 @2xl:px-5 @2xl:py-4">
        <h2 className="text-lg leading-6 font-semibold">{title}</h2>
        <p className="mt-1 text-pretty text-muted-foreground">{description}</p>
      </header>
      <p role="status" className="sr-only">
        {given ? news : "Loading the keys"}
      </p>
      {given ? (
        <ul ref={list} className="divide-y border-t">
          {providers.map((provider) => {
            const { id, name } = provider;
            const mine = open?.id === id ? open : undefined;
            return (
              <ProviderRow
                key={id}
                provider={provider}
                providers={providers}
                saved={keys[id]}
                view={mine?.view}
                text={mine?.text ?? ""}
                onText={(text) => setOpen({ id, view: "form", text })}
                onView={(view) => {
                  flushSync(() => setOpen(view && { id, view, text: "" }));
                  if (!view) back(id);
                }}
                onMove={(to) => {
                  setOpen({ id: to.id, view: "form", text: mine?.text ?? "" });
                  setNews(`The key is now at ${to.name}. It is not saved yet.`);
                }}
                onSave={async (text) => {
                  const saved = await onSave(id, text);
                  flushSync(() => {
                    set(id, saved);
                    setOpen((now) => (now?.id === id ? undefined : now));
                    setNews(`${name}: the key works and is saved.`);
                  });
                  if (!document.activeElement?.closest("button, a, input")) back(id);
                }}
                onTest={async () => {
                  const saved = await onTest(id);
                  set(id, saved);
                  setNews(saved.state === "works" ? `${name}: the key works.` : `${name}: the key was refused. ${saved.problem ?? ""}`);
                }}
                onRemove={async () => {
                  await onRemove(id);
                  flushSync(() => {
                    setKeys(({ [id]: gone, ...rest }) => (void gone, rest));
                    setOpen((now) => (now?.id === id ? undefined : now));
                    setNews(`${name}: the key is removed.`);
                  });
                  if (!document.activeElement?.closest("button, a, input")) back(id);
                }}
              />
            );
          })}
        </ul>
      ) : (
        <ul aria-hidden="true" className="divide-y border-t">
          {providers.map(({ id }) => (
            <li key={id} className="flex items-center gap-3.5 px-4 py-4 @2xl:px-5">
              <Skeleton className="size-10 rounded-lg" />
              <span className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-3 w-20" />
              </span>
              <Skeleton className="h-8 w-20" />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

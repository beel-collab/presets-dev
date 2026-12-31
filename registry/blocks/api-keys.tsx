"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { type ReactNode, useRef, useState } from "react";
import { type KeyDraft, KeyForm, NewKey } from "@/components/presets/api-keys-form";
import { type ApiKey, KeyRow, keyColumns } from "@/components/presets/api-keys-row";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/presets/dialog";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

const noKeys: ApiKey[] = [];
/** Everything but the pictures. */
const contentOf = (keys: ApiKey[]) => JSON.stringify(keys, (name, value) => (name === "icon" ? undefined : value));

export interface ApiKeysProps {
  /** Every key, with only its first and last letters. Leave it out while you load. */
  keys?: ApiKey[];
  /** Shows gray shapes, also when keys is missing. */
  loading?: boolean;
  /** Makes a key on your server and returns the whole of it, once. Throw an error when it did not work. */
  onCreate: (draft: KeyDraft) => Promise<{ id: string; secret: string }>;
  /** Saves another name, access or limit. Throw an error when it did not work. */
  onChange: (id: string, draft: KeyDraft) => Promise<unknown>;
  /** Stops a key for good. Throw an error when it did not work. */
  onRevoke: (id: string) => Promise<unknown>;
}

export function ApiKeys({ keys: given, loading: isLoading, onCreate, onChange, onRevoke }: ApiKeysProps) {
  const first = given ?? noKeys;
  const loading = isLoading || !given;
  const [loaded, setLoaded] = useState(first);
  const [keys, setKeys] = useState(first);
  // New keys from outside, such as after loading. The same keys in a new list must not undo what people changed since.
  if (loaded !== first) {
    setLoaded(first);
    if (contentOf(loaded) !== contentOf(first)) setKeys(first);
  }
  const [making, setMaking] = useState(false);
  /** A key that was just made. It is in the list once people have closed it. */
  const [made, setMade] = useState<{ key: ApiKey; secret: string }>();
  const [showSecret, setShowSecret] = useState(false);
  const [newest, setNewest] = useState<string>();
  const [editing, setEditing] = useState<string[]>([]);
  const [revoking, setRevoking] = useState<ApiKey>();
  const [asking, setAsking] = useState(false);
  const [revokeState, setRevokeState] = useState<"idle" | "busy" | "failed">("idle");
  const [message, setMessage] = useState("");
  const card = useRef<HTMLDivElement>(null);
  const rows = useRef(new Map<string, HTMLDivElement>());
  const working = keys.filter(({ stopped }) => !stopped);
  const busy = making || showSecret;

  /** The menu button of a row, or the row itself when the key no longer works. */
  const inRow = (id: string) => rows.current.get(id)?.querySelector("button") ?? rows.current.get(id) ?? null;

  async function create(draft: KeyDraft) {
    const { id, secret } = await onCreate(draft);
    if (!secret) throw new Error("The server gave back no key.");
    const start = secret.slice(0, secret.lastIndexOf("_", 12) + 1 || 4);
    setMade({ secret, key: { ...draft, id, start, end: secret.slice(-4), used: 0 } });
    setMaking(false);
    setShowSecret(true);
  }

  function putAway() {
    if (!made) return;
    // The list may have it already, when you loaded the keys again in the meantime.
    setKeys((all) => [made.key, ...all.filter(({ id }) => id !== made.key.id)]);
    setNewest(made.key.id);
    setShowSecret(false);
    setMessage(`${made.key.name} is in the list.`);
    requestAnimationFrame(() => inRow(made.key.id)?.focus({ preventScroll: true }));
  }

  function stopEditing(id: string) {
    // The form is about to go away. People who went on somewhere else are not pulled back.
    const [row, now] = [rows.current.get(id), document.activeElement];
    if (now === document.body || row?.closest("li")?.contains(now)) inRow(id)?.focus();
    setEditing((all) => all.filter((one) => one !== id));
  }

  async function revoke({ id, name }: ApiKey) {
    setRevokeState("busy");
    try {
      await onRevoke(id);
    } catch {
      return setRevokeState("failed");
    }
    setKeys((all) => all.map((one) => (one.id === id ? { ...one, stopped: "revoked" } : one)));
    setMessage(`${name} is revoked.`);
    setRevokeState("idle");
    setAsking(false);
  }

  return (
    <Card ref={card} className="@container w-full max-w-4xl gap-0 overflow-hidden p-0">
      <div className="flex items-center gap-4 p-4 @lg:px-4">
        <div className="mr-auto min-w-0">
          <h2 className="text-base leading-6 font-semibold">API keys</h2>
          <p role="status" className="mt-0.5 text-sm text-muted-foreground tabular-nums">
            {loading ? "Loading keys" : keys.length === 0 ? "" : working.length === 0 ? "No active keys" : `${working.length} active ${working.length === 1 ? "key" : "keys"}`}
          </p>
        </div>
        {(loading || keys.length > 0) && (
          <Button data-new-key="" disabled={loading || busy} focusableWhenDisabled={busy} onClick={() => setMaking(true)}>
            Create key
          </Button>
        )}
      </div>

      <Fold open={making}>
        <KeyForm
          taken={working.map(({ name }) => name)}
          onSubmit={create}
          onCancel={() => {
            setMaking(false);
            // The button at the top, or the one in the empty list.
            requestAnimationFrame(() => card.current?.querySelector<HTMLElement>("[data-new-key]")?.focus());
          }}
        />
      </Fold>
      <Fold open={showSecret}>
        {made && <NewKey key={made.key.id} name={made.key.name} secret={made.secret} hidden={hide(made.secret, made.key)} onDone={putAway} />}
      </Fold>

      {loading ? (
        <ul aria-hidden="true" className="divide-y border-t">
          {[36, 44, 28].map((width) => (
            <li key={width} className="flex h-18 items-center gap-5 px-4 @lg:px-5">
              <div className="flex flex-1 flex-col gap-2.5">
                <Skeleton className="h-3" style={{ width: `${width}%` }} />
                <Skeleton className="h-2.5 w-36" />
              </div>
              <Skeleton className="h-2.5 w-24 @max-lg:hidden" />
              <Skeleton className="h-2.5 w-32 @max-3xl:hidden" />
            </li>
          ))}
        </ul>
      ) : keys.length > 0 ? (
        <>
        <div aria-hidden="true" className={cn("hidden gap-x-4 border-t bg-muted/60 py-2 pr-4 pl-4 text-xs font-medium text-muted-foreground @3xl:grid", keyColumns)}>
          {["Name", "Access", "Requests this month", "Last used"].map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
        <ul className="divide-y border-t">
          {keys.map((key) => (
            <li key={key.id} className={key.id === newest ? "transition-[opacity,translate] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:-translate-y-3 starting:opacity-0" : undefined}>
              <KeyRow
                apiKey={key}
                ref={(row) => {
                  if (row) rows.current.set(key.id, row);
                  return () => void rows.current.delete(key.id);
                }}
                editing={editing.includes(key.id)}
                onEdit={() => setEditing((all) => [...all, key.id])}
                onRevoke={() => {
                  setMessage("");
                  setRevoking(key);
                  setRevokeState("idle");
                  setAsking(true);
                }}
              />
              <Fold open={editing.includes(key.id) && !key.stopped}>
                <KeyForm
                  first={{ ...key, ends: key.ends ?? null }}
                  taken={working.filter(({ id }) => id !== key.id).map(({ name }) => name)}
                  onSubmit={async (draft) => {
                    await onChange(key.id, draft);
                    setKeys((all) => all.map((one) => (one.id === key.id ? { ...one, ...draft } : one)));
                    setMessage(`${draft.name} is saved.`);
                    stopEditing(key.id);
                  }}
                  onCancel={() => stopEditing(key.id)}
                />
              </Fold>
            </li>
          ))}
        </ul>
        </>
      ) : (
        !busy && (
          <EmptyState
            className="border-t"
            title="No keys yet"
            description="Create a key to use the API from your own services."
            action={<Button data-new-key="" onClick={() => setMaking(true)}>Create key</Button>}
          />
        )
      )}
      <p role="status" className="sr-only">
        {message}
      </p>

      {/* It stays open until the answer is there, so nobody misses that a key still works. */}
      <Dialog open={asking} onOpenChange={(open) => (open || revokeState !== "busy") && setAsking(open)}>
        {revoking && (
          <DialogContent finalFocus={() => inRow(revoking.id) ?? true}>
            <DialogHeader>
              <DialogTitle className="wrap-anywhere">Revoke {revoking.name}?</DialogTitle>
              <DialogDescription>
                {revoking.lastUsed ? `It was last used ${revoking.lastUsed}. ` : "It was never used. "}
                Services using this key lose access immediately. This can’t be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="sm:items-center">
              <p role="alert" className="mr-auto text-sm text-destructive">
                {revokeState === "failed" && "The key still works. Try again."}
              </p>
              <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
              <Button variant="destructive" loading={revokeState === "busy"} onClick={() => revoke(revoking)}>
                Revoke key
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </Card>
  );
}

/** Dots instead of the letters in the middle, just as many. */
function hide(secret: string, { start, end }: ApiKey) {
  return start + "•".repeat(Math.max(0, secret.length - start.length - end.length)) + end;
}

function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <Collapsible.Root open={open}>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden border-t bg-muted/50 transition-[height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
        {children}
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

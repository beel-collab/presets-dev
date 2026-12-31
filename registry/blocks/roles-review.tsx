"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface RoleChange {
  role: { id: string; name: string; people: number };
  permission: { id: string; name: string };
  /** True when the role gets it, false when the role loses it. */
  allowed: boolean;
}

export function Sign({ plus, className }: { plus: boolean; className?: string }) {
  return (
    <span className={cn("grid size-5 shrink-0 place-items-center rounded-full", plus ? "bg-green-soft text-green-ink" : "bg-red-soft text-red-ink", className)}>
      <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
        <path d={plus ? "M5 12h14M12 5v14" : "M5 12h14"} />
      </svg>
    </span>
  );
}

const lower = (text: string) => text[0].toLowerCase() + text.slice(1);
const count = (number: number, one: string, other: string) => `${number} ${number === 1 ? one : other}`;

/** Stays at the bottom, so people see from the start where they save. It says every change in words before it can be saved. */
export function RolesReview({
  changes,
  onUndo,
  onDiscard,
  onSave,
}: {
  changes: RoleChange[];
  onUndo: (change: RoleChange) => void;
  onDiscard: () => void;
  onSave: () => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  // Keeps the last words while the bar moves away.
  const [shown, setShown] = useState(changes);
  if (changes.length > 0 && changes !== shown) setShown(changes);
  const openedAt = useRef(0);
  const title = useRef<HTMLParagraphElement>(null);
  if (changes.length === 0 && state !== "saved" && open) setOpen(false);
  if (changes.length > 0 ? state === "saved" : state === "failed") setState("idle");

  useEffect(() => {
    if (state !== "saved") return;
    const timer = setTimeout(() => setState("idle"), 1800);
    return () => clearTimeout(timer);
  }, [state]);

  async function press() {
    if (!open) {
      openedAt.current = performance.now();
      return setOpen(true);
    }
    // Save stands where Review was. The second click of a double click is not a yes.
    if (performance.now() - openedAt.current < 500) return;
    setState("saving");
    try {
      await onSave();
      setOpen(false);
      setState("saved");
    } catch {
      setState("failed");
    }
  }

  const byRole = [...new Set(shown.map(({ role }) => role.id))].map((id) => shown.filter(({ role }) => role.id === id));
  const words = state === "saved" ? "Saved" : changes.length === 0 ? "No changes" : count(changes.length, "change", "changes");

  return (
    <div className="sticky bottom-0 z-10">
      <Collapsible.Root open={open} onOpenChange={setOpen} className="overflow-y-clip rounded-b-xl border-t bg-popover">
        <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
          <div className="grid max-h-[min(20rem,50svh)] gap-6 overflow-y-auto border-b p-4 @2xl:px-5 @2xl:grid-cols-2">
            {byRole.map((list) => (
              <div key={list[0].role.id} className="min-w-0">
                <p>
                  <span className="font-semibold">{list[0].role.name}</span>
                  <span className="text-muted-foreground"> changes for {count(list[0].role.people, "person", "people")}</span>
                </p>
                <ul className="mt-2">
                  {list.map((change) => (
                    <li key={change.permission.id} className="flex min-h-9 items-center gap-2.5">
                      <Sign plus={change.allowed} />
                      <span className="min-w-0 flex-1 wrap-anywhere">
                        {change.allowed ? "Can now " : "Can no longer "}
                        {lower(change.permission.name)}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={state === "saving"}
                        aria-label={`Undo: ${change.role.name}, ${lower(change.permission.name)}`}
                        onClick={() => {
                          onUndo(change);
                          title.current?.focus();
                        }}
                      >
                        Undo
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Collapsible.Panel>
        <div className="flex min-h-12 flex-wrap items-center gap-2 px-4 py-2.5 @2xl:px-5">
          {state === "failed" && (
            <p role="alert" className="text-destructive @max-xl:w-full @xl:order-1">
              That didn’t save. Try again.
            </p>
          )}
          <p ref={title} tabIndex={-1} className={cn("mr-auto font-medium tabular-nums outline-none", changes.length === 0 && state !== "saved" && "font-normal text-muted-foreground")}>
            <span role="status">{words}</span>
          </p>
          {state !== "saved" && (
            <>
              {changes.length > 0 && (
                <Button variant="ghost" className="order-1" disabled={state === "saving"} onClick={onDiscard}>
                  Discard
                </Button>
              )}
              <Button className="order-1" disabled={changes.length === 0} loading={state === "saving"} aria-expanded={open ? undefined : false} onClick={press}>
                {open ? `Save ${count(shown.length, "change", "changes")}` : "Review and save"}
              </Button>
            </>
          )}
        </div>
      </Collapsible.Root>
    </div>
  );
}

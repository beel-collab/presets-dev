"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/presets/dialog";
import { IconMorph } from "@/components/presets/icon-morph";
import { cn } from "@/lib/utils";

const never = () => () => {};

function readDraft(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function parseDraft(text: string | null) {
  try {
    const draft = JSON.parse(text ?? "{}");
    return typeof draft === "object" && draft ? draft : {};
  } catch {
    return {};
  }
}

/** Only the fields that people changed. They stay in this tab, so a reload does not lose them. */
export function useDraft<Values extends object>(key: string) {
  const [typed, setTyped] = useState<Partial<Values>>();
  const kept = useSyncExternalStore(never, () => readDraft(key), () => null);
  const draft: Partial<Values> = typed ?? parseDraft(kept);

  useEffect(() => {
    if (!typed) return;
    try {
      if (Object.keys(typed).length > 0) sessionStorage.setItem(key, JSON.stringify(typed));
      else sessionStorage.removeItem(key);
    } catch {
      // Some browsers block this. The changes are then only on the page.
    }
  }, [key, typed]);

  /** The first change starts from what was kept. */
  const setDraft = (next: (now: Partial<Values>) => Partial<Values>) => setTyped((now) => next(now ?? parseDraft(kept)));

  return { draft, wasKept: !typed && Object.keys(draft).length > 0, setDraft };
}

interface ChangesBarProps {
  count: number;
  state: "idle" | "saving" | "saved" | "failed";
  /** The changes are from before the page was loaded again. */
  wasKept: boolean;
  onUndo: () => void;
  /** The id of the form. The button belongs to it, so Enter in a field saves too. */
  form: string;
}

/** Comes up when something changed, and stays at the bottom of the window until it is saved. */
export function ChangesBar({ count, state, wasKept, onUndo, form }: ChangesBarProps) {
  const saved = state === "saved" && count === 0;
  const open = count > 0 || saved;
  const text = saved
    ? "Saved"
    : state === "failed"
      ? "Not saved. Check your connection and try again."
      : wasKept
        ? `We kept ${count === 1 ? "a change" : `${count} changes`} you did not save.`
        : `${count} ${count === 1 ? "change is" : "changes are"} not saved.`;

  return (
    <div
      data-slot="changes-bar"
      inert={!open}
      className={cn(
        "sticky bottom-0 z-10 grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
      )}
    >
      <div className="min-h-0 overflow-hidden rounded-b-xl">
        <div className="flex flex-col gap-3 rounded-b-xl border-t bg-popover px-4 py-3 @md:min-h-14 @md:flex-row @md:items-center @2xl:px-5">
          <p role={state === "failed" ? "alert" : "status"} className={cn("flex min-w-0 flex-1 items-center gap-2 font-medium", state === "failed" && "text-destructive")}>
            {saved && <IconMorph icon="copy" active className="size-4 text-green-ink" />}
            {open && text}
          </p>
          {!saved && (
            <div className="flex gap-2 *:flex-1 @md:*:flex-none">
              <Button variant="ghost" size="sm" disabled={state === "saving"} onClick={onUndo}>
                Undo {count === 1 ? "it" : "all"}
              </Button>
              <Button type="submit" form={form} size="sm" loading={state === "saving"}>
                {state === "failed" ? "Try again" : "Save changes"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface LeaveDialogProps {
  /** There are changes that are not saved. */
  active: boolean;
  /** Save, and then call go. */
  onSave: (go: () => void) => void;
  onLeave: () => void;
}

/** Asks before a link or a closed tab takes the changes away. */
export function LeaveDialog({ active, onSave, onLeave }: LeaveDialogProps) {
  const [link, setLink] = useState<HTMLAnchorElement | null>(null);
  const letGo = useRef(false);

  useEffect(() => {
    if (!active) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (!letGo.current) event.preventDefault();
    };
    const click = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!target || letGo.current || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if ((target.target && target.target !== "_self") || target.hasAttribute("download")) return;
      // A link to a place on this page loses nothing.
      if (target.href.split("#")[0] === location.href.split("#")[0]) return;
      event.preventDefault();
      event.stopPropagation();
      setLink(target);
    };
    window.addEventListener("beforeunload", beforeUnload);
    // Before the router of your app gets the click.
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", click, true);
    };
  }, [active]);

  function go(target: HTMLAnchorElement | null) {
    letGo.current = true;
    target?.click();
    // If the link did not leave the page, we ask again next time.
    setTimeout(() => (letGo.current = false), 1000);
  }

  return (
    <Dialog open={link !== null} onOpenChange={(open) => !open && setLink(null)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save your changes first?</DialogTitle>
          <DialogDescription>You changed your profile, and it is not saved yet.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="secondary"
            onClick={() => {
              setLink(null);
              onLeave();
              go(link);
            }}
          >
            Leave without saving
          </Button>
          <Button
            onClick={() => {
              setLink(null);
              onSave(() => go(link));
            }}
          >
            Save and leave
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

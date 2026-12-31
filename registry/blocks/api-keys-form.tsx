"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { CopyButton } from "@/components/presets/copy-button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { cn } from "@/lib/utils";

export const accesses = { full: "Read and write", read: "Read only" };
export type Access = keyof typeof accesses;

/** What people fill in for a key. */
export interface KeyDraft {
  name: string;
  access: Access;
  /** Requests per month. null means no limit. */
  limit: number | null;
  /** The last day the key works, as year-month-day. null means it does not end. */
  ends: string | null;
}

const lengths = { never: "Never", "30": "In 30 days", "90": "In 90 days", "365": "In a year" };

function dayFromNow(days: string) {
  if (days === "never") return null;
  const date = new Date();
  date.setDate(date.getDate() + Number(days));
  return date.toLocaleDateString("sv-SE");
}

/** Reads "10,000" and "10 000" too. */
function readLimit(text: unknown) {
  const digits = String(text ?? "").replace(/[\s,.]/g, "");
  return /^\d+$/.test(digits) && Number(digits) > 0 ? Number(digits) : null;
}

interface KeyFormProps {
  /** The key to change. Without it, the form makes a new one. */
  first?: KeyDraft;
  /** Names that other keys have. */
  taken: string[];
  onSubmit: (draft: KeyDraft) => Promise<unknown>;
  onCancel: () => void;
}

export function KeyForm({ first, taken, onSubmit, onCancel }: KeyFormProps) {
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");

  return (
    <Form<{ name: string; access: Access; limit: string; ends?: string }>
      className="flex flex-col gap-5 p-4 @lg:p-5"
      onKeyDown={(event) => {
        // An open select closes itself first.
        if (event.key === "Escape" && !event.defaultPrevented && !saving) onCancel();
      }}
      onFormSubmit={async ({ name, access, limit, ends }) => {
        if (saving) return;
        setSaving(true);
        setProblem("");
        try {
          await onSubmit({ name: name.trim(), access, limit: readLimit(limit), ends: first ? first.ends : dayFromNow(ends ?? "never") });
        } catch {
          setProblem(first ? "That didn’t save. Try again." : "The key was not created. Try again.");
          setSaving(false);
        }
      }}
    >
      <div className="grid gap-x-4 gap-y-5 @lg:grid-cols-2 @3xl:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <Field
          name="name"
          validate={(value) => {
            const name = String(value).trim().toLowerCase();
            if (!name) return "Give the key a name.";
            return taken.some((one) => one.toLowerCase() === name) ? "Another key has this name." : null;
          }}
        >
          <FieldLabel>Name</FieldLabel>
          {/* It opens because people asked for it, so they can start typing. */}
          <Input autoFocus autoComplete="off" maxLength={80} defaultValue={first?.name} placeholder="Where you will use it, such as GitHub Actions" />
          <FieldError />
        </Field>
        <Field name="access">
          <FieldLabel>Access</FieldLabel>
          <Select<Access> defaultValue={first?.access ?? "read"} items={accesses}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(accesses).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field name="limit" validate={(value) => (value === "" || readLimit(value) ? null : "Use a whole number above 0.")}>
          <FieldLabel>Monthly limit</FieldLabel>
          <Input inputMode="numeric" autoComplete="off" maxLength={15} defaultValue={first?.limit ? first.limit.toLocaleString("en-US") : ""} placeholder="No limit" className="tabular-nums" />
          <FieldError />
        </Field>
        {!first && (
          <Field name="ends">
            <FieldLabel>Expires</FieldLabel>
            <Select defaultValue="never" items={lengths}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(lengths).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" loading={saving}>
          {first ? "Save" : "Create key"}
        </Button>
        {/* A key that is being made cannot be called back, so nobody may leave before it shows. */}
        <Button variant="ghost" disabled={saving} onClick={onCancel}>
          Cancel
        </Button>
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      </div>
    </Form>
  );
}

interface NewKeyProps {
  name: string;
  secret: string;
  /** The same text with dots in the middle, just as long. */
  hidden: string;
  /** The key is closed for good. */
  onDone: () => void;
}

/** Shows a new key once. It asks again when people close it without copying it. */
export function NewKey({ name, secret, hidden, onDone }: NewKeyProps) {
  const [saved, setSaved] = useState(false);
  const [asking, setAsking] = useState(false);
  const [closing, setClosing] = useState(false);
  const buttons = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLElement>(null);
  const plain = useRef<HTMLElement>(null);

  // The form with the pressed button is gone. The next thing to do is copying, unless people went on in the list.
  useEffect(() => {
    if (!document.activeElement?.closest("li")) buttons.current?.querySelector("button")?.focus();
  }, []);

  // Closing the tab would lose the key too.
  useEffect(() => {
    if (saved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [saved]);

  function close() {
    if (closing) return;
    setClosing(true);
    const time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420;
    const options = { duration: time, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" as const };
    // The letters turn into dots from left to right. This is the last time anyone sees them.
    plain.current?.animate({ clipPath: ["inset(0 0 0 0%)", "inset(0 0 0 100%)"] }, options);
    const sweep = cover.current?.animate({ clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] }, options);
    if (sweep) sweep.onfinish = onDone;
    else onDone();
  }

  function finish() {
    if (saved) return close();
    setAsking(true);
    buttons.current?.querySelector("button")?.focus();
  }

  return (
    <section aria-label={`New key, ${name}`} className="p-4 @lg:p-5">
      <h3 className="text-base font-semibold wrap-anywhere">{name}</h3>
      <p className="mt-0.5 text-sm text-pretty text-muted-foreground">Copy the key now and keep it safe. You can’t see it again.</p>
      <div
        translate="no"
        // Copying by hand counts too.
        onCopy={() => setSaved(true)}
        className="mt-4 grid rounded-md bg-yellow-soft px-4 py-3.5 font-mono text-sm leading-6 break-all text-yellow-ink *:col-start-1 *:row-start-1"
      >
        <code ref={plain} className="select-all">
          {secret}
        </code>
        <code ref={cover} aria-hidden="true" className="pointer-events-none select-none [clip-path:inset(0_100%_0_0)]">
          {hidden}
        </code>
      </div>
      <div ref={buttons} className="mt-4 flex flex-wrap items-center gap-3">
        <CopyButton value={secret} variant={saved ? "secondary" : "default"} onCopied={() => setSaved(true)}>
          Copy key
        </CopyButton>
        <Button variant={saved ? "default" : "secondary"} aria-disabled={closing || undefined} onClick={asking ? close : finish}>
          {asking && !saved ? "I saved it, close" : "Done"}
        </Button>
        <Reminder show={asking && !saved}>You have not copied it. If you lose it, you have to create a new one.</Reminder>
      </div>
    </section>
  );
}

function Reminder({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <p role="alert" className={cn("min-w-52 flex-1 text-sm text-pretty", !show && "hidden")}>
      {show && children}
    </p>
  );
}

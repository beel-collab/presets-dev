"use client";

import { Badge } from "@/components/presets/badge";
import { CopyValue } from "@/components/presets/copy-button";
import { cn } from "@/lib/utils";

export interface DnsRecord {
  id: string;
  type: "A" | "AAAA" | "CNAME" | "TXT";
  /** The part before the domain. "@" is the domain itself. */
  name: string;
  value: string;
  result: RecordResult;
}

export type RecordResult =
  | { state: "new" | "found" | "missing" }
  /** There is a record, but with another value. */
  | { state: "wrong"; found: string }
  /** The right record is there, and an old one next to it. */
  | { state: "extra"; found: string }
  /** The domain was added twice, such as www.presets.example.presets.example. */
  | { state: "misplaced"; found: string };

/** What is wrong with a record, and what to do about it. */
function explain({ type, name, result }: DnsRecord) {
  switch (result.state) {
    case "missing":
      return "Not there yet. A new record often shows up within an hour, sometimes after a day.";
    case "wrong":
      return (
        <>
          It has the value <Found>{result.found}</Found> now. Change it to the one above.
        </>
      );
    case "extra":
      return (
        <>
          There is a second {type} record with <Found>{result.found}</Found>. Remove that one.
        </>
      );
    case "misplaced":
      return (
        <>
          We found it at <Found>{result.found}</Found>. Your provider adds the domain by itself, so enter only <Found>{name}</Found> as the name.
        </>
      );
  }
}

function Found({ children }: { children: string }) {
  return (
    <span translate="no" className="font-mono text-xs wrap-anywhere text-foreground">
      {children}
    </span>
  );
}

const words = { new: "Not checked yet", found: "Found", missing: "Not found", wrong: "Wrong value", extra: "One too many", misplaced: "Wrong name" };
const tints = { new: "secondary", found: "green", missing: "yellow", wrong: "destructive", extra: "destructive", misplaced: "destructive" } as const;

export function RecordRow({ record, checking }: { record: DnsRecord; checking: boolean }) {
  const { type, name, value, result } = record;
  const { state } = result;
  const problem = explain(record);
  const badge = <Badge variant={checking ? "secondary" : tints[state]}>{checking ? "Checking" : words[state]}</Badge>;

  return (
    <li className="grid grid-cols-[1rem_minmax(0,1fr)] gap-x-3 px-4 py-4 text-sm @lg:px-5 @2xl:grid-cols-[1rem_3.5rem_minmax(0,0.8fr)_minmax(0,1.4fr)_7.5rem] @2xl:items-center @2xl:py-3">
      <Mark state={checking ? "checking" : state} />
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-xs font-medium">{type}</span>
        <span className="@2xl:hidden">{badge}</span>
      </span>
      <Copied label="Name" what={`the name of the ${type} record`} value={name} />
      <Copied label="Value" what={`the value of the ${type} record`} value={value} />
      <span className="hidden text-right @2xl:block">{badge}</span>
      {problem && (
        // It stays while it checks again, so the list does not jump.
        <p
          className={cn(
            "col-start-2 mt-2 text-sm text-pretty text-muted-foreground transition-opacity duration-300 motion-reduce:transition-none @2xl:col-end-[-1] @2xl:mt-1 @2xl:pb-1 starting:opacity-0",
            checking && "opacity-50",
          )}
        >
          {problem}
        </p>
      )}
    </li>
  );
}

function Copied({ label, what, value }: { label: string; what: string; value: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2 @max-2xl:col-start-2 @max-2xl:mt-1">
      <span className="w-10 shrink-0 text-xs text-muted-foreground @2xl:hidden">{label}</span>
      <CopyValue value={value} size="sm" aria-label={`Copy ${what}, ${value}`} title={value} className="-ml-2" />
    </span>
  );
}

function Mark({ state }: { state: DnsRecord["result"]["state"] | "checking" }) {
  const path = {
    new: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z",
    checking: "M21 12a9 9 0 1 1-6.2-8.6",
    found: "M20 6 9 17l-5-5",
    missing: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z",
    wrong: "M18 6 6 18M6 6l12 12",
    extra: "M18 6 6 18M6 6l12 12",
    misplaced: "M18 6 6 18M6 6l12 12",
  }[state];
  const open = state === "new" || state === "missing";
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-4 @max-2xl:mt-0.5", state === "checking" && "animate-spin text-muted-foreground motion-reduce:animate-pulse", open && "text-muted-foreground", path.startsWith("M18") && "text-destructive", state === "found" && "text-success")}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={open ? "0.5 4.5" : undefined}
      aria-hidden="true"
    >
      {state === "found" ? (
        // The check is drawn when the record is found.
        <path d={path} pathLength={1} strokeDasharray="1 2" className="transition-[stroke-dashoffset] duration-300 ease-out [stroke-dashoffset:0] motion-reduce:transition-none starting:[stroke-dashoffset:1]" />
      ) : (
        <path d={path} />
      )}
    </svg>
  );
}

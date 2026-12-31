"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { type ComponentProps, type ReactNode, useState } from "react";
import { type AgentState, Elapsed, RollText, StateIcon, stateNames } from "@/components/presets/agent-state";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface ToolCallData {
  id: string;
  /** What it does, in plain words. Change it when it is done, such as "Searching files" to "Searched 14 files". */
  label: string;
  /** The logo of the tool, such as GitHub. The state then moves to the end of the line. */
  icon?: ReactNode;
  /** A little more, such as a file name. */
  detail?: string;
  status?: AgentState;
  /** What it found, in one short sentence. Stays under the line, so nobody has to open it. */
  result?: string;
  /** When it started and ended, in milliseconds, as Date.now() gives it. */
  startedAt?: number;
  endedAt?: number;
  /** What went in. Text shows as it is. Data shows as a list, or as JSON when it is nested. */
  input?: unknown;
  /** What came out. */
  output?: unknown;
  /** What went wrong, when it failed. Shows under the line. */
  error?: string;
  /** Adds a button to a failed call. Set the status to running when people press it. */
  onRetry?: () => void;
  /** Anything else to show inside, such as a picture or a code diff. */
  children?: ReactNode;
}

export interface ToolCallProps
  extends Omit<ToolCallData, "id" | "children">,
    Omit<ComponentProps<"div">, "color"> {
  defaultOpen?: boolean;
  locale?: string;
}

export function ToolCall({
  label,
  icon,
  detail,
  result,
  status = "done",
  startedAt,
  endedAt,
  input,
  output,
  error,
  onRetry,
  defaultOpen = false,
  locale,
  className,
  children,
  ...props
}: ToolCallProps) {
  const line = <Line wide icon={icon} state={status} label={label} detail={detail} startedAt={startedAt} endedAt={endedAt} locale={locale} />;
  const failed = status === "failed";
  const text = failed && error ? error : result;
  const canRetry = failed && onRetry !== undefined;
  const under = (text || canRetry) && (
    <div className="ms-6 mt-0.5 mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      {text && <p className={cn("min-w-0 flex-1 basis-56 leading-5 text-pretty wrap-anywhere", failed && error ? "text-destructive" : "text-muted-foreground")}>{text}</p>}
      {canRetry && (
        <Button
          variant="secondary"
          size="sm"
          aria-label={`Try again: ${label}`}
          onClick={(event) => {
            // The button goes away while it runs again, so focus stays with the call.
            event.currentTarget.closest<HTMLElement>("[data-slot=tool-call]")?.focus({ preventScroll: true });
            onRetry();
          }}
        >
          Try again
        </Button>
      )}
    </div>
  );
  return (
    <Fold slot="tool-call" wide={Boolean(icon)} className={className} defaultOpen={defaultOpen} line={line} under={under} {...props}>
      {(input !== undefined || output !== undefined || children) && (
        <div className="ms-6 mb-3 grid gap-3 pt-1">
          {(input !== undefined || output !== undefined) && (
            <div className="divide-y overflow-hidden rounded-xl border bg-card">
              {input !== undefined && <Data name="Input" value={input} />}
              {output !== undefined && <Data name="Output" value={output} />}
            </div>
          )}
          {children}
        </div>
      )}
    </Fold>
  );
}

export interface ToolCallGroupProps extends Omit<ComponentProps<"div">, "children"> {
  calls: ToolCallData[];
  /** The line people see when all is done, such as "Looked through the code". By default the first label and how many more. */
  label?: string;
  /** Set it while more calls may come, so the line does not say it is done between two calls. */
  working?: boolean;
  defaultOpen?: boolean;
  locale?: string;
}

/** Several calls in one line. While they run, it shows what happens right now. */
export function ToolCallGroup({ calls, label, working = false, defaultOpen = false, locale, ...props }: ToolCallGroupProps) {
  const is = (state: AgentState) => (call: ToolCallData) => (call.status ?? "done") === state;
  const failed = calls.filter(is("failed")).length;
  const open = calls.some(is("running")) || calls.some(is("waiting"));
  const state: AgentState = calls.some(is("asking"))
    ? "asking"
    : calls.every(is("waiting")) && !working
      ? "waiting"
      : open || working
        ? "running"
        : failed === calls.length
          ? "failed"
          : "done";

  // Screen readers hear the result once, and only when they were here while it worked.
  const [watched, setWatched] = useState(false);
  if (state === "running" && !watched) setWatched(true);

  if (calls.length === 0) return null;
  const summary = label ?? (calls.length === 1 ? calls[0].label : `${calls[0].label} and ${calls.length - 1} more`);
  const current = calls.find(is("asking")) ?? calls.findLast(is("running")) ?? calls.findLast((call) => !is("waiting")(call)) ?? calls[0];
  const over = state === "done" || state === "failed";
  const starts = calls.flatMap(({ startedAt }) => startedAt ?? []);
  const ends = calls.flatMap(({ endedAt }) => endedAt ?? []);
  const icons = calls.filter(({ icon }) => icon).slice(0, 4);

  return (
    <Fold
      slot="tool-call-group"
      defaultOpen={defaultOpen}
      line={
        <Line
          icon={
            icons.length > 0 && (
              <span className="flex gap-1">
                {icons.map(({ id, icon }) => (
                  <Logo key={id}>{icon}</Logo>
                ))}
              </span>
            )
          }
          state={state}
          label={over ? summary : current.label}
          detail={over ? undefined : current.detail}
          problem={failed && over ? (failed === calls.length ? "all failed" : `${failed} failed`) : undefined}
          startedAt={starts.length ? Math.min(...starts) : undefined}
          endedAt={over && ends.length ? Math.max(...ends) : undefined}
          locale={locale}
        />
      }
      {...props}
    >
      <ul className="mt-1 mb-2 divide-y rounded-lg border bg-card px-3">
        {calls.map(({ id, children, ...call }) => (
          <li key={id} className="py-1 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
            <ToolCall {...call} locale={locale}>
              {children}
            </ToolCall>
          </li>
        ))}
      </ul>
      <span role="status" className="sr-only">
        {watched && over ? `${stateNames[state]}: ${summary}` : ""}
      </span>
    </Fold>
  );
}

interface LineProps extends Pick<ToolCallData, "label" | "detail" | "startedAt" | "endedAt"> {
  state: AgentState;
  icon?: ReactNode;
  /** The time and the state stand at the end of the row. */
  wide?: boolean;
  problem?: string;
  locale?: string;
}

function Line({ state, icon, wide, label, detail, problem, startedAt, endedAt, locale }: LineProps) {
  const mark = problem && state === "done" ? <WarningIcon /> : <StateIcon state={state} />;
  return (
    <>
      {icon ? wide ? <Logo>{icon}</Logo> : icon : mark}
      <span className="sr-only">{stateNames[state]}: </span>
      <RollText text={label} working={state === "running"} />
      {detail && <span className="min-w-10 shrink-[99] truncate text-muted-foreground">{detail}</span>}
      {problem && <span className="shrink-0 rounded-full bg-red-soft px-2 py-0.5 text-xs font-medium text-red-ink">{problem}</span>}
      <span className={cn("flex shrink-0 items-center gap-2", wide && icon && "ms-auto")}>
        {/* An ended call without an end time shows no time, instead of a clock that never stops. */}
        {(endedAt !== undefined || state === "running") && <Elapsed startedAt={startedAt} endedAt={endedAt} locale={locale} className="shrink-0 text-xs text-muted-foreground" />}
        {/* A group with a problem says so in words already. */}
        {icon && !problem && mark}
      </span>
    </>
  );
}

function Logo({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center text-foreground [&_svg]:size-full">
      {children}
    </span>
  );
}

/** Done, but not all of it went well. */
function WarningIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0 fill-yellow-soft text-yellow-ink" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.3 4.2 2.6 17.6A2 2 0 0 0 4.3 20.6h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17v.01" />
    </svg>
  );
}

/** A line that opens when there is something inside, and is plain text when there is not. */
function Fold({
  slot,
  wide,
  line,
  under,
  defaultOpen,
  className,
  children,
  ...props
}: { slot: string; wide?: boolean; line: ReactNode; under?: ReactNode; defaultOpen: boolean } & ComponentProps<"div">) {
  const row = cn("flex min-h-8 max-w-full items-center gap-2 text-start", wide && "w-full", under ? "text-foreground" : "text-muted-foreground");
  return (
    <Collapsible.Root data-slot={slot} tabIndex={-1} defaultOpen={defaultOpen} className={cn("w-full min-w-0 text-sm outline-none", className)} {...props}>
      {children ? (
        <Collapsible.Trigger
          className={cn(
            row,
            "group cursor-pointer rounded-sm outline-ring transition-colors hover:text-foreground focus-visible:outline-2 data-panel-open:text-foreground",
          )}
        >
          {line}
          <svg
            className="size-3.5 shrink-0 opacity-60 transition-[rotate,opacity] duration-200 group-hover:opacity-100 group-data-panel-open:rotate-90 motion-reduce:transition-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m9 6 6 6-6 6" />
          </svg>
        </Collapsible.Trigger>
      ) : (
        <div className={row}>{line}</div>
      )}
      {under}
      {children && (
        <Collapsible.Panel
          hiddenUntilFound
          className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none"
        >
          {children}
        </Collapsible.Panel>
      )}
    </Collapsible.Root>
  );
}

/** Long results stay short until someone asks for all of it, so a huge one cannot slow down the page. */
const shortLength = 4000;

function Data({ name, value }: { name: string; value: unknown }) {
  const [all, setAll] = useState(false);
  const rows = toRows(value);
  const text = rows ? "" : toText(value);
  return (
    <section aria-label={name} className="px-4 py-3">
      <p className="mb-1.5 text-xs font-medium text-muted-foreground">{name}</p>
      {rows ? (
        <dl className="grid grid-cols-[fit-content(40%)_minmax(0,1fr)] gap-x-4 gap-y-1">
          {rows.map(([key, item]) => (
            <div key={key} className="contents">
              <dt className="wrap-anywhere text-muted-foreground">{key}</dt>
              <dd className="wrap-anywhere whitespace-pre-wrap text-foreground">{item}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <pre
          // Focusable, so people can scroll it with the keyboard.
          tabIndex={0}
          className="max-h-62.5 overflow-auto rounded-sm font-mono text-xs/5 wrap-anywhere whitespace-pre-wrap text-foreground outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {all ? text : text.slice(0, shortLength) || "Empty"}
        </pre>
      )}
      {!all && text.length > shortLength && (
        <button
          type="button"
          onClick={(event) => {
            // The button goes away, so focus moves to the text it belongs to.
            (event.currentTarget.previousElementSibling as HTMLElement).focus();
            setAll(true);
          }}
          className="mt-2 h-6 cursor-pointer rounded-(--radius-button) text-xs font-medium underline-offset-4 outline-ring hover:underline focus-visible:outline-2"
        >
          Show all of it
        </button>
      )}
    </section>
  );
}

/** Simple data, such as { max_results: 5 }, reads better as "Max results  5" than as code. */
function toRows(value: unknown): [string, string][] | undefined {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return;
  const entries = Object.entries(value);
  if (entries.length === 0 || entries.length > 12 || entries.some(([, item]) => typeof item === "object" && item !== null)) return;
  return entries.map(([key, item]) => {
    const words = key.replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase();
    return [words.charAt(0).toUpperCase() + words.slice(1), typeof item === "boolean" ? (item ? "Yes" : "No") : String(item ?? "None")];
  });
}

function toText(value: unknown) {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value);
  }
}

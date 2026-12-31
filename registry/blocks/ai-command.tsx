"use client";

import { Dialog } from "@base-ui/react/dialog";
import { type KeyboardEvent, type ReactElement, type ReactNode, type RefObject, useEffect, useId, useRef, useState } from "react";
import { AiCommandAnswers } from "@/components/presets/ai-command-answer";
import { type AiCommandAsk, type AiCommandTurn, type Confirm, type Talk, useTalk, waitingAction } from "@/components/presets/ai-command-talk";
import { Button } from "@/components/presets/button";
import { matchTitle } from "@/components/presets/command-search";
import { Kbd } from "@/components/presets/kbd";
import { cn } from "@/lib/utils";

export interface AiCommandItem {
  /** Must be unique in the whole list. */
  id: string;
  title: string;
  icon?: ReactNode;
  /** A few quiet words after the title. */
  hint?: string;
  /** Other words people may search for. */
  keywords?: string;
  /** Shown on the right, such as "mod+n" or "g i". You have to listen for the keys yourself. */
  shortcut?: string;
  onSelect: () => void;
}

export interface AiCommandGroup {
  title: string;
  items: AiCommandItem[];
  /** Your server already searched these, so they show in the order you give them. */
  searched?: boolean;
}

export interface AiCommandProps {
  /** The pages and actions of your app. */
  groups: AiCommandGroup[];
  /** Answers a question, part by part. Throw an error when it did not work. */
  ask: AiCommandAsk;
  /** Does what the AI proposed, after people confirmed it. Throw an error when it did not work. Without it no action is shown. */
  onConfirm?: Confirm;
  /** Questions to show while the box is empty. */
  suggestions?: string[];
  /** A talk that is already there, such as one your server saved. */
  defaultTurns?: AiCommandTurn[];
  /** Called when people type, to search on your server. */
  onSearchChange?: (search: string) => void;
  /** Set it while your server searches. */
  loading?: boolean;
  placeholder?: string;
  className?: string;
}

/** The box as a part of a page. */
export function AiCommand({ ask, onConfirm, defaultTurns, className, ...props }: AiCommandProps) {
  const talk = useTalk(ask, onConfirm, defaultTurns);
  const box = useRef<HTMLInputElement>(null);
  return (
    <div data-slot="ai-command" className={cn("w-full overflow-hidden rounded-2xl border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground", className)}>
      <Panel {...props} talk={talk} box={box} startWithTalk={(defaultTurns?.length ?? 0) > 0} />
    </div>
  );
}

export interface AiCommandDialogProps extends AiCommandProps {
  /** The element that opens it, such as a Button. */
  trigger?: ReactElement;
  /** Opens it with ⌘K on a Mac and Ctrl K elsewhere. */
  hotkey?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** The box in a window, for the whole app. */
export function AiCommandDialog({ ask, onConfirm, defaultTurns, trigger, hotkey = true, open: openProp, onOpenChange, className, ...props }: AiCommandDialogProps) {
  const [innerOpen, setInnerOpen] = useState(false);
  const talk = useTalk(ask, onConfirm, defaultTurns);
  const box = useRef<HTMLInputElement>(null);
  const open = openProp ?? innerOpen;

  function changeOpen(next: boolean) {
    setInnerOpen(next);
    onOpenChange?.(next);
  }

  useEffect(() => {
    if (!hotkey) return;
    function onKeyDown(event: globalThis.KeyboardEvent) {
      // On a Mac, Ctrl K already deletes the rest of a line.
      const mod = /mac|iphone|ipad/i.test(navigator.platform) ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
      if (!mod || event.shiftKey || event.altKey || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      if (!event.repeat) changeOpen(!open);
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  });

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      {trigger && <Dialog.Trigger render={trigger} />}
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          data-slot="ai-command"
          aria-label="Search or ask"
          initialFocus={box}
          className={cn(
            // Held at the top, so the box stays in place when the rest grows.
            "fixed inset-x-3 top-3 z-50 mx-auto max-w-2xl origin-top overflow-hidden rounded-2xl border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground outline-hidden sm:top-[12vh]",
            "transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
        >
          <Panel {...props} talk={talk} box={box} onClose={() => changeOpen(false)} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface Row extends AiCommandItem {
  /** The words of a question, which start the AI. */
  question?: string;
}
interface Section {
  title?: string;
  rows: Row[];
}

/** Everything that matches, best first. The group with the best match comes first. */
function find(groups: AiCommandGroup[], search: string): Section[] {
  return groups
    .map(({ title, items, searched }) => {
      const found = items.flatMap((item) => {
        const score = searched ? 0 : matchTitle(search, item.title, `${item.keywords ?? ""} ${title}`)?.score;
        return score === undefined ? [] : [{ item, score }];
      });
      found.sort((a, b) => b.score - a.score);
      return { title, rows: found.map(({ item }) => item), best: found[0]?.score ?? 0 };
    })
    .filter(({ rows }) => rows.length > 0)
    .sort((a, b) => b.best - a.best);
}

interface PanelProps extends Omit<AiCommandProps, "ask" | "onConfirm" | "defaultTurns" | "className"> {
  talk: Talk;
  box: RefObject<HTMLInputElement | null>;
  startWithTalk?: boolean;
  onClose?: () => void;
}

function Panel({ groups, suggestions = [], onSearchChange, loading = false, placeholder = "Search, or ask a question", talk, box, startWithTalk = false, onClose }: PanelProps) {
  const id = useId();
  const [text, setText] = useState("");
  const [talking, setTalking] = useState(startWithTalk);
  const [at, setAt] = useState(0);
  const [height, setHeight] = useState<number>();
  const list = useRef<HTMLDivElement>(null);
  const query = text.trim();
  const last = talk.turns.at(-1);
  const working = last?.state === "working";

  const question = (words: string, key: string): Row => ({ id: key, title: words, question: words, icon: <Icon path={spark} />, onSelect: () => {} });
  let sections: Section[];
  if (query) {
    const found = find(groups, query);
    const row = { rows: [question(query, "ask")] };
    // A question goes to the AI with one Enter. A word opens the page or action, and asking stays one key away.
    const isQuestion = /[?？؟]$/.test(query) || query.split(/\s+/).length > 3;
    sections = isQuestion || found.length === 0 ? [row, ...found] : [...found, row];
  } else {
    sections = [
      ...(last ? [{ title: "Your last answer", rows: [{ id: "back", title: last.question, icon: <Icon path="M4 5h16v11H9l-5 4V5Z" />, onSelect: () => setTalking(true) }] }] : []),
      ...(suggestions.length > 0 ? [{ title: "Ask", rows: suggestions.map((words, index) => question(words, `suggestion-${index}`)) }] : []),
      ...groups.filter(({ items }) => items.length > 0).map(({ title, items }) => ({ title, rows: items })),
    ];
  }
  const rows = sections.flatMap((section) => section.rows);
  const active = Math.min(at, rows.length - 1);

  function change(next: string) {
    setText(next);
    setAt(0);
    if (!talking) onSearchChange?.(next);
    list.current?.scrollTo(0, 0);
  }

  function ask(words: string) {
    talk.ask(words, talking ? talk.turns : []);
    change("");
    if (!talking) onSearchChange?.("");
    setTalking(true);
    box.current?.focus();
  }

  function goBack() {
    talk.stop();
    setTalking(false);
    change("");
    box.current?.focus();
  }

  function choose(row: Row) {
    if (row.question) return ask(row.question);
    if (row.id === "back") return row.onSelect();
    onClose?.();
    change("");
    row.onSelect();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    const { key } = event;
    const mod = event.metaKey || event.ctrlKey;
    if (talking) {
      if (key === "Backspace" && text === "") {
        event.preventDefault();
        goBack();
      } else if (key === "Enter" && query) {
        event.preventDefault();
        if (!working) ask(query);
      }
      return;
    }
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      const next = (active + (key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
      setAt(next);
      document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (key === "Enter") {
      event.preventDefault();
      if (mod && query) ask(query);
      else if (rows[active] && !event.repeat) choose(rows[active]);
    }
  }

  /** Works in the whole panel, so people can read the answer first. */
  function onPanelKeyDown(event: KeyboardEvent) {
    if (!talking) return;
    if (event.key === "Escape") {
      event.preventDefault();
      // The window stays open for the first press.
      event.stopPropagation();
      return goBack();
    }
    if (query || event.key !== "Enter" || event.repeat || !(event.metaKey || event.ctrlKey)) return;
    const turn = waitingAction(talk);
    if (!turn || turn.action?.destructive) return;
    event.preventDefault();
    talk.confirm(turn);
  }

  function watchHeight(element: HTMLDivElement | null) {
    if (!element) return;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }

  let index = -1;
  return (
    <div onKeyDown={onPanelKeyDown}>
      <div className="flex h-12 items-center gap-1 border-b ps-2 pe-2.5">
        {talking ? (
          <Button size="icon" variant="ghost" aria-label="Back to the search" className="text-muted-foreground" onClick={goBack}>
            <Icon path="M19 12H5m6-6-6 6 6 6" className="rtl:-scale-x-100" />
          </Button>
        ) : (
          <span className="grid size-9 shrink-0 place-items-center text-muted-foreground">
            {loading ? <Icon path="M21 12a9 9 0 1 1-6.2-8.6" className="animate-spin motion-reduce:animate-pulse" /> : <Icon path="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm2 9-4-4" />}
          </span>
        )}
        <input
          ref={box}
          type="text"
          autoComplete="off"
          enterKeyHint={talking ? "send" : "go"}
          aria-label={talking ? "Ask a follow-up question" : placeholder}
          placeholder={talking ? "Ask a follow-up question" : placeholder}
          value={text}
          onChange={(event) => change(event.target.value)}
          onKeyDown={onKeyDown}
          {...(!talking && { role: "combobox", "aria-expanded": true, "aria-controls": `${id}-list`, "aria-autocomplete": "list", "aria-activedescendant": rows.length > 0 ? `${id}-${active}` : undefined })}
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        {talking && working && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              talk.stop();
              box.current?.focus();
            }}
          >
            Stop
          </Button>
        )}
        {talking && !working && query && (
          <Button size="sm" onClick={() => ask(query)}>
            Ask
          </Button>
        )}
      </div>
      <div style={{ height }} className="overflow-hidden transition-[height] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none">
        <div ref={watchHeight}>
          {talking ? (
            <AiCommandAnswers talk={talk} box={box} />
          ) : (
            <div ref={list} id={`${id}-list`} role="listbox" aria-label="Results" className="max-h-[min(27.5rem,60dvh)] scroll-py-2 overflow-y-auto overscroll-contain p-2">
              {sections.map(({ title, rows }, section) => (
                <div key={title ?? "ask"} role="group" aria-labelledby={title && `${id}-group-${section}`} aria-label={title ? undefined : "Ask the AI"} className="not-first:mt-2">
                  {title && (
                    <div id={`${id}-group-${section}`} className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">
                      {title}
                    </div>
                  )}
                  {rows.map((row) => {
                    const place = ++index;
                    return <RowView key={row.id} id={`${id}-${place}`} row={row} active={place === active} asking={row.id === "ask"} onPoint={() => setAt(place)} onChoose={() => choose(row)} />;
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <p role="status" className="sr-only">
        {talking
          ? working
            ? (last?.step ?? "Thinking")
            : last?.state === "done"
              ? `${last.answer.replace(/ ?\[\d+\]|[*#`]/g, "")}${last.outcome === "done" ? ` ${last.action?.doneText}` : last.action && !last.outcome ? ` Waiting for you: ${last.action.title}` : ""}`
              : ""
          : query
            ? `${rows.length - 1} results`
            : ""}
      </p>
    </div>
  );
}

function RowView({ id, row, active, asking, onPoint, onChoose }: { id: string; row: Row; active: boolean; asking: boolean; onPoint: () => void; onChoose: () => void }) {
  return (
    <div
      id={id}
      role="option"
      aria-selected={active}
      onPointerMove={() => !active && onPoint()}
      // Keeps the focus in the box.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onChoose}
      className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-(--radius-button) px-2.5 text-sm select-none sm:min-h-10 [&_svg]:shrink-0", active && "bg-accent text-accent-foreground")}
    >
      {row.icon && <span className={cn("[&_svg]:size-4", row.question ? "text-purple-ink" : "text-muted-foreground")}>{row.icon}</span>}
      <span className="flex min-w-0 flex-1 items-baseline gap-2">
        <span className="truncate">
          {asking && <span className="text-muted-foreground">Ask: </span>}
          {row.title}
        </span>
        {row.hint && <span className="min-w-0 shrink-2 truncate text-xs text-muted-foreground">{row.hint}</span>}
      </span>
      {(asking || row.shortcut) && <Kbd keys={asking ? (active ? "enter" : "mod+enter") : row.shortcut!} className="text-foreground/80 max-sm:hidden" />}
    </div>
  );
}

const spark = "M12 4c.8 4.6 3.4 7.2 8 8-4.6.8-7.2 3.4-8 8-.8-4.6-3.4-7.2-8-8 4.6-.8 7.2-3.4 8-8Z";

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={cn("size-4", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

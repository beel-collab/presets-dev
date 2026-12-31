"use client";

import { type KeyboardEvent, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { ContactIcon, Section } from "@/components/presets/contacts-fields";
import type { DayWriter, Entry, EntryKind } from "@/components/presets/contacts-state";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

const icons: Record<EntryKind, string> = {
  note: "M5 5h14v14H5zM8.5 10h7M8.5 14h4",
  call: "M6 4h3l1.5 4.5-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2L20 15v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z",
  email: "M4 6h16v12H4zM4.5 7l7.5 6 7.5-6",
  meeting: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5M16 5.3a3 3 0 0 1 0 5.4M17.5 14.4c1.8.7 3 2.3 3 4.6",
  done: "m6 12.5 4 4 8-9",
  deal: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
};
const looks: Record<EntryKind, string> = {
  note: "bg-yellow-soft text-yellow-ink",
  call: "bg-green-soft text-green-ink",
  email: "bg-blue-soft text-blue-ink",
  meeting: "bg-purple-soft text-purple-ink",
  done: "bg-teal-soft text-teal-ink",
  deal: "bg-orange-soft text-orange-ink",
};
const names: Record<EntryKind, string> = { note: "Note", call: "Call", email: "Email", meeting: "Meeting", done: "Done", deal: "Deal" };
const kinds = [
  { value: "note", label: "Note" },
  { value: "call", label: "Call" },
  { value: "meeting", label: "Meeting" },
] as const;

const few = 6;

interface ContactsHistoryProps {
  /** The first name of the person. */
  name: string;
  entries: Entry[];
  me: string;
  days: DayWriter;
  /** Something that was just done, and where its text was on the screen. It flies to its place here. */
  landing?: { id: string; from: DOMRect };
  onAdd: (kind: EntryKind, text: string) => void;
  onEdit: (entry: Entry, text: string) => void;
  onDelete: (entry: Entry) => void;
}

/** Everything that happened with one person, newest first, with a place to write down more. */
export function ContactsHistory({ name, entries, me, days, landing, onAdd, onEdit, onDelete }: ContactsHistoryProps) {
  const [kind, setKind] = useState<(typeof kinds)[number]["value"]>("note");
  const [draft, setDraft] = useState("");
  const [isLong, setIsLong] = useState(false);
  const [editing, setEditing] = useState<{ id: string; text: string }>();
  const list = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const flown = useRef<string>(undefined);
  const shown = isLong ? entries : entries.slice(0, few);

  useLayoutEffect(() => {
    if (!landing || flown.current === landing.id) return;
    const text = list.current?.querySelector<HTMLElement>(`[data-entry="${CSS.escape(landing.id)}"] [data-text]`);
    if (!text) return;
    flown.current = landing.id;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = text.getBoundingClientRect();
    text.animate(
      { transform: [`translate(${landing.from.left - to.left}px, ${landing.from.top - to.top}px)`, "none"] },
      { duration: 520, easing: "cubic-bezier(0.3, 0.9, 0.3, 1)" },
    );
  }, [landing, entries]);

  function add() {
    if (!draft.trim()) return input.current?.focus();
    onAdd(kind, draft.trim());
    setDraft("");
    setKind("note");
    input.current?.focus();
  }

  function saveEdit() {
    const entry = entries.find(({ id }) => id === editing?.id);
    if (entry && editing?.text.trim() && editing.text.trim() !== entry.text) onEdit(entry, editing.text.trim());
    leaveEdit();
  }

  function leaveEdit() {
    const id = editing?.id;
    setEditing(undefined);
    requestAnimationFrame(() => id && list.current?.querySelector<HTMLElement>(`[data-entry="${CSS.escape(id)}"] button`)?.focus());
  }

  function remove(entry: Entry) {
    onDelete(entry);
    // The button is gone with its note.
    input.current?.focus();
  }

  /** ⌘ Enter or Ctrl Enter saves, as Enter makes a new line. */
  function onKeyDown(event: KeyboardEvent, save: () => void, cancel?: () => void) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      save();
    } else if (event.key === "Escape" && cancel) {
      event.stopPropagation();
      cancel();
    }
  }

  return (
    <Section title="History">
      <div className="rounded-xl border border-input transition-colors outline-ring has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:-outline-offset-1">
        <Textarea
          ref={input}
          rows={2}
          value={draft}
          onChange={({ target }) => setDraft(target.value)}
          onKeyDown={(event) => onKeyDown(event, add)}
          aria-label={`Write something about ${name}`}
          placeholder={kind === "note" ? "Write a note" : kind === "call" ? "What did you talk about?" : "What came out of the meeting?"}
          className="block min-h-0 resize-none border-0 bg-transparent focus-visible:outline-0"
        />
        <div className="flex items-center justify-between gap-2 p-2 pt-0">
          <SegmentedControl aria-label="Kind" options={kinds} value={kind} onValueChange={setKind} className="h-8 text-xs" />
          <Button size="sm" onClick={add} disabled={!draft.trim()} focusableWhenDisabled>
            Save
          </Button>
        </div>
      </div>

      <ol ref={list} className="mt-5">
        {shown.map((entry, index) => {
          const isOwn = entry.by === me && ["note", "call", "meeting"].includes(entry.kind);
          return (
            <li key={entry.id} data-entry={entry.id} className="group relative flex gap-3 pb-4 text-sm">
              {index < shown.length - 1 && <span aria-hidden="true" className="absolute top-9 bottom-1 left-4 w-px bg-border" />}
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", looks[entry.kind])}>
                <ContactIcon path={icons[entry.kind]} />
              </span>
              <div className="min-w-0 flex-1 pt-1.5">
                {editing?.id === entry.id ? (
                  <div>
                    <Textarea
                      autoFocus
                      rows={2}
                      value={editing.text}
                      onChange={({ target }) => setEditing({ id: entry.id, text: target.value })}
                      onKeyDown={(event) => onKeyDown(event, saveEdit, leaveEdit)}
                      aria-label="Change the text"
                      className="min-h-0"
                    />
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" onClick={saveEdit}>
                        Save
                      </Button>
                      <Button size="sm" variant="ghost" onClick={leaveEdit}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p data-text className="relative z-10 text-pretty whitespace-pre-wrap wrap-anywhere">
                      <span className="sr-only">{names[entry.kind]}: </span>
                      {entry.text}
                    </p>
                    <div className="mt-0.5 flex min-h-6 items-center gap-1 text-xs text-muted-foreground">
                      <span>
                        {days.past(entry.date)}, {entry.by === me ? "you" : entry.by}
                      </span>
                      {isOwn && (
                        <span className="ml-1 flex transition-opacity pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100">
                          {(["Change", "Delete"] as const).map((action) => (
                            <button
                              key={action}
                              type="button"
                              onClick={() => (action === "Change" ? setEditing({ id: entry.id, text: entry.text }) : remove(entry))}
                              className="h-6 cursor-pointer rounded-(--radius-button) px-1.5 outline-ring transition-colors hover:text-foreground focus-visible:outline-2 pointer-coarse:h-8 pointer-coarse:px-2.5"
                            >
                              {action}
                              <span className="sr-only">: {entry.text.slice(0, 40)}</span>
                            </button>
                          ))}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {entries.length === 0 && <p className="text-sm text-muted-foreground">Nothing yet. Write down how you met.</p>}
      {entries.length > few && (
        <Button variant="ghost" size="sm" onClick={() => setIsLong(!isLong)} aria-expanded={isLong} className="-mt-2 ml-7 font-normal text-muted-foreground">
          {isLong ? "Show less" : `Show ${entries.length - few} older`}
        </Button>
      )}
    </Section>
  );
}

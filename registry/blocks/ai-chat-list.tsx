"use client";

import { type KeyboardEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { RollText, StateIcon } from "@/components/presets/agent-state";
import { type Chat, isBusy, threadOf } from "@/components/presets/ai-chat-state";
import { Button } from "@/components/presets/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { SearchField } from "@/components/presets/search-field";
import { cn } from "@/lib/utils";

export interface ChatListProps {
  chats: Chat[];
  openId: string;
  /** Called with the chat, and with the message when people came from a search. */
  onOpen: (id: string, message?: string) => void;
  onRename: (id: string, title: string) => void;
  onRemove: (id: string) => void;
  onRestore: (id: string) => void;
  /** Undo is over. */
  onForget: (id: string) => void;
}

/** The past chats. The search looks into every message, and a result opens at the message it found. */
export function ChatList({ chats, openId, onOpen, onRename, onRemove, onRestore, onForget }: ChatListProps) {
  const [search, setSearch] = useState("");
  const [renaming, setRenaming] = useState<string>();
  const [back, setBack] = useState<string>();
  const today = useToday();
  const words = search.trim().toLowerCase();

  const groups: { label: string; list: { chat: Chat; found?: Found }[] }[] = [];
  for (const chat of [...chats].sort((a, b) => b.date - a.date)) {
    const found = words ? find(chat, words) : undefined;
    if (words && (!found || chat.removed)) continue;
    const label = words ? "Results" : groupOf(chat.date, today);
    if (groups.at(-1)?.label !== label) groups.push({ label, list: [] });
    groups[groups.length - 1].list.push({ chat, found });
  }

  return (
    <>
      <div className="sticky top-0 z-1 bg-inherit px-3 pb-2">
        <SearchField aria-label="Search chats" placeholder="Search" value={search} onValueChange={setSearch} />
      </div>
      <nav aria-label="Chats" className="flex flex-col gap-4 px-3 pt-2 pb-4">
        {groups.map(({ label, list }) => (
          <section key={label} aria-label={label || undefined}>
            <h2 className="flex h-7 items-center px-2 text-xs font-medium text-muted-foreground">{words ? `${list.length} ${list.length === 1 ? "chat" : "chats"}` : label}</h2>
            <ul>
              {list.map(({ chat, found }) => (
                <li key={chat.id}>
                  {chat.removed ? (
                    <RemovedRow
                      onGone={() => onForget(chat.id)}
                      onUndo={() => {
                        setBack(chat.id);
                        onRestore(chat.id);
                      }}
                    />
                  ) : renaming === chat.id ? (
                    <RenameRow
                      title={chat.title}
                      onDone={(title, byKey) => {
                        if (title) onRename(chat.id, title);
                        setRenaming(undefined);
                        setBack(byKey ? chat.id : undefined);
                      }}
                    />
                  ) : (
                    <Row
                      chat={chat}
                      found={found}
                      isOpen={chat.id === openId}
                      takeFocus={back === chat.id}
                      onOpen={() => {
                        setBack(undefined);
                        onOpen(chat.id, found?.message);
                      }}
                      onRename={() => setRenaming(chat.id)}
                      onRemove={() => {
                        setBack(undefined);
                        onRemove(chat.id);
                      }}
                    />
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
        {groups.length === 0 && (
          <p className="px-2 py-1.5 text-sm text-pretty text-muted-foreground">{words ? `No chat says “${search.trim()}”.` : "Your chats show up here."}</p>
        )}
      </nav>
      <p role="status" className="sr-only">
        {words && `${groups[0]?.list.length ?? 0} chats found`}
      </p>
    </>
  );
}

interface RowProps {
  chat: Chat;
  found?: Found;
  isOpen: boolean;
  /** Moves the focus here when the row comes back after rename or undo. */
  takeFocus: boolean;
  onOpen: () => void;
  onRename: () => void;
  onRemove: () => void;
}

function Row({ chat, found, isOpen, takeFocus, onOpen, onRename, onRemove }: RowProps) {
  const button = useRef<HTMLButtonElement>(null);
  const chosen = useRef(false);
  const busy = threadOf(chat).some(isBusy);

  useEffect(() => {
    if (takeFocus) button.current?.focus();
  }, [takeFocus]);

  return (
    <div className={cn("group/row relative flex rounded-md transition-colors motion-reduce:transition-none", isOpen ? "bg-secondary" : "hover:bg-accent has-data-popup-open:bg-accent")}>
      <button
        ref={button}
        type="button"
        aria-current={isOpen ? "page" : undefined}
        onClick={onOpen}
        className={cn(
          "flex min-h-8 min-w-0 flex-1 cursor-pointer flex-col justify-center rounded-(--radius-button) py-1.5 pr-10 pl-2 text-start text-sm outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2 pointer-coarse:min-h-11",
          !isOpen && !chat.unread && "text-foreground/80",
        )}
      >
        <RollText text={chat.title} className={cn("w-full", chat.unread && "font-medium")} />
        {found?.text && (
          <span className="block w-full truncate text-xs leading-5 text-muted-foreground">
            {found.text[0]}
            <mark className="rounded-[3px] bg-yellow-soft px-0.5 font-medium text-yellow-ink">{found.text[1]}</mark>
            {found.text[2]}
          </span>
        )}
        {busy && <span className="sr-only">, writing an answer</span>}
        {chat.unread && <span className="sr-only">, new answer</span>}
      </button>
      {(busy || chat.unread) && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-1.5 grid h-9 w-7 place-items-center transition-opacity [@media(hover:hover)]:group-focus-within/row:opacity-0 [@media(hover:hover)]:group-hover/row:opacity-0 pointer-coarse:right-10 pointer-coarse:h-11"
        >
          {busy ? <StateIcon state="running" className="size-3.5" /> : <span className="size-2 rounded-full bg-primary motion-safe:transition-[scale] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:starting:scale-0" />}
        </span>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Actions for ${chat.title}`}
              className="absolute top-1 right-1 size-7 text-muted-foreground hover:text-foreground data-popup-open:opacity-100 pointer-coarse:size-9 [@media(hover:hover)]:not-group-hover/row:not-group-focus-within/row:opacity-0"
            />
          }
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.75" />
            <circle cx="12" cy="12" r="1.75" />
            <circle cx="19" cy="12" r="1.75" />
          </svg>
        </DropdownMenuTrigger>
        {/* The row turns into something else, which takes the focus itself. */}
        <DropdownMenuContent align="end" finalFocus={() => !chosen.current}>
          <DropdownMenuItem
            onClick={() => {
              chosen.current = true;
              onRename();
            }}
          >
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => {
              chosen.current = true;
              onRemove();
            }}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function RenameRow({ title, onDone }: { title: string; onDone: (title: string | undefined, byKey: boolean) => void }) {
  const field = useRef<HTMLInputElement>(null);
  const done = useRef(false);

  useEffect(() => {
    // After the menu has closed and given up the focus.
    const frame = requestAnimationFrame(() => field.current?.select());
    return () => cancelAnimationFrame(frame);
  }, []);

  function finish(save: boolean, byKey: boolean) {
    if (done.current) return;
    done.current = true;
    const next = field.current?.value.trim();
    onDone(save && next && next !== title ? next : undefined, byKey);
  }
  function handleKey(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") finish(true, true);
    if (event.key !== "Escape") return;
    // The sheet around it on phones stays open.
    event.stopPropagation();
    finish(false, true);
  }

  return (
    <input
      ref={field}
      aria-label="Name of this chat"
      defaultValue={title}
      onKeyDown={handleKey}
      onBlur={() => finish(true, false)}
      className="block h-9 w-full rounded-md bg-background px-2 text-base outline-2 -outline-offset-2 outline-ring sm:text-sm pointer-coarse:h-11"
    />
  );
}

/** Stands in the place of a deleted chat. The line shows how long undo is there, and it is also the timer. */
function RemovedRow({ onUndo, onGone }: { onUndo: () => void; onGone: () => void }) {
  const row = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const clock = useRef<Animation>(null);
  const gone = useRef(onGone);
  useEffect(() => {
    gone.current = onGone;
  });

  /** It never runs out while people point at it, or stand on it with the keyboard. */
  function check() {
    const isHeld = row.current?.matches(":hover") || undo.current?.matches(":focus-visible");
    if (isHeld) clock.current?.pause();
    else if (clock.current?.playState === "paused") clock.current.play();
  }

  useEffect(() => {
    const box = row.current!;
    const time = line.current!.animate({ transform: ["scaleX(1)", "scaleX(0)"] }, { duration: 7000, fill: "forwards" });
    let close: Animation | undefined;
    time.onfinish = () => {
      const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 200;
      close = box.animate({ height: [`${box.offsetHeight}px`, "0px"], opacity: [1, 0] }, { duration, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" });
      close.onfinish = () => gone.current();
    };
    clock.current = time;
    const frame = requestAnimationFrame(() => {
      undo.current?.focus({ preventScroll: true });
      check();
    });
    return () => {
      cancelAnimationFrame(frame);
      time.cancel();
      close?.cancel();
    };
  }, []);

  return (
    <div ref={row} onPointerEnter={check} onPointerLeave={check} onFocus={check} onBlur={check} className="relative flex h-9 items-center justify-between overflow-hidden rounded-md pr-1 pl-2 text-sm text-muted-foreground pointer-coarse:h-11">
      <span role="status">Deleted</span>
      <Button ref={undo} variant="ghost" size="sm" className="h-7 px-2.5 text-foreground focus-visible:-outline-offset-2 pointer-coarse:h-9" onClick={onUndo}>
        Undo
      </Button>
      <span ref={line} aria-hidden="true" className="absolute inset-x-2 bottom-0 h-0.5 origin-left rounded-full bg-primary motion-reduce:opacity-0" />
    </div>
  );
}

interface Found {
  /** The message with the words. Undefined when only the title has them. */
  message?: string;
  /** The words, with a little before and after them. */
  text?: [string, string, string];
}

function find(chat: Chat, words: string): Found | undefined {
  for (const { id, text } of threadOf(chat)) {
    const plain = text.replace(/[*_`>|#]|:?-{3,}:?/g, "").replace(/\s+/g, " ");
    const at = plain.toLowerCase().indexOf(words);
    if (at < 0) continue;
    const start = at < 24 ? 0 : plain.indexOf(" ", at - 20) + 1;
    const from = start > at ? at : start;
    return { message: id, text: [(from ? "… " : "") + plain.slice(from, at), plain.slice(at, at + words.length), plain.slice(at + words.length, at + 80)] };
  }
  return chat.title.toLowerCase().includes(words) ? {} : undefined;
}

const dayOf = (date: number) => new Date(date).setHours(0, 0, 0, 0);

function groupOf(date: number, today: number | undefined): string {
  if (today === undefined) return "";
  const ago = Math.round((today - dayOf(date)) / 86_400_000);
  return ago <= 0 ? "Today" : ago === 1 ? "Yesterday" : ago < 7 ? "Last 7 days" : "Older";
}

/** Undefined on the server, which does not know the time zone of the person. */
function useToday() {
  return useSyncExternalStore(
    () => () => {},
    () => dayOf(Date.now()),
    () => undefined,
  );
}

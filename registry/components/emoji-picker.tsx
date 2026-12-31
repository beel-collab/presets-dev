"use client";

import { type ComponentProps, type KeyboardEvent, memo, useEffect, useId, useMemo, useRef, useState } from "react";
import { EmojiFooter, toneNames, tones, withTone } from "@/components/presets/emoji-picker-footer";
import { cn } from "@/lib/utils";

export interface PickedEmoji {
  /** With the skin tone people chose. */
  emoji: string;
  /** Such as "thumbs up". Use it as the label for screen readers. */
  name: string;
}

export interface EmojiPickerProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  onPick: (picked: PickedEmoji) => void;
  /** What shows at the top, until people have used enough of their own. Two rows of 8 fit best. */
  suggested?: string[];
  /** Puts the cursor in the search field when it opens. */
  autoFocus?: boolean;
}

interface Emoji {
  emoji: string;
  name: string;
  words: string;
  hasTones: boolean;
}
interface Group {
  id: string;
  name: string;
  list: Emoji[];
}

const icons: Record<string, string> = {
  recent: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7.5V12l3 2",
  smileys: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01",
  people: "M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5a7.5 7.5 0 0 1 15 0",
  nature: "M5 19c0-9 5-14 15-14 0 10-5 15-13 13M5 21c1-5 4-8 8-10",
  food: "M4.5 9h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V9ZM16.5 10.5h1.8a2.5 2.5 0 0 1 0 5h-1.8M8 3v2.5M13 3v2.5",
  travel: "M5 12.5 6.8 7a1.5 1.5 0 0 1 1.4-1h7.6a1.5 1.5 0 0 1 1.4 1l1.8 5.5M4 12.5h16V18H4v-5.5ZM6 18v2M18 18v2M7.5 15.3h.01M16.5 15.3h.01",
  activities: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.5 9.5c6 0 11 5 11 11M9.5 3.5c0 6 5 11 11 11",
  objects: "M9 18h6M10 21h4M8.5 15a6 6 0 1 1 7 0c-.6.5-.5 1.2-.5 3H9c0-1.8 0-2.5-.5-3Z",
  symbols: "M12 20S4 15.5 4 9.7A4.2 4.2 0 0 1 12 7.9a4.2 4.2 0 0 1 8 1.8C20 15.5 12 20 12 20Z",
  flags: "M5.5 21V4M5.5 4.5c4-2 8 2 13 0v9c-5 2-9-2-13 0",
};

const columns = 8;
const oftenUsed = "👍 ❤️ 😂 🎉 🙏 🔥 😊 👀 ✅ 🙌 💯 😍 🤔 👏 🚀 👋".split(" ");

function readLine(line: string): Emoji {
  const space = line.indexOf(" ");
  const hasTones = line[space - 1] === "+";
  const [name, words = ""] = line.slice(space + 1).split("|");
  return { emoji: line.slice(0, hasTones ? space - 1 : space), name, words: ` ${name} ${words}`.toLowerCase(), hasTones };
}

let loaded: Group[] | undefined;
async function load() {
  // The list is large, so it comes only when someone opens a picker.
  const { emojiGroups } = await import("./emoji-list");
  loaded ??= emojiGroups.map(({ id, name, list }) => ({ id, name, list: list.split("\n").map(readLine) }));
  return loaded;
}

/** Best matches first: the whole name, then names that start with it, then other words. */
function search(groups: Group[], query: string) {
  const words = query.toLowerCase().trim().split(/\s+/);
  const found: { item: Emoji; score: number }[] = [];
  for (const { list } of groups) {
    for (const item of list) {
      if (!words.every((word) => item.words.includes(` ${word}`))) continue;
      const name = item.name.toLowerCase();
      const text = words.join(" ");
      found.push({ item, score: name === text ? 0 : name.startsWith(text) ? 1 : ` ${name}`.includes(` ${text}`) ? 2 : 3 });
    }
  }
  return found.sort((a, b) => a.score - b.score).map(({ item }) => item);
}

const store = {
  read(key: string): string {
    try {
      return localStorage.getItem(key) ?? "";
    } catch {
      return "";
    }
  },
  write(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Private windows can block this. Then it is only not remembered.
    }
  },
};

export function EmojiPicker({ onPick, suggested = oftenUsed, autoFocus = false, className, ...props }: EmojiPickerProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [groups, setGroups] = useState(loaded);
  const [failed, setFailed] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [tone, setTone] = useState(0);
  const [picksTone, setPicksTone] = useState(false);
  const [query, setQuery] = useState("");
  /** The place of the marked emoji in everything that shows. */
  const [marked, setMarked] = useState(-1);
  const [current, setCurrent] = useState("");

  function start() {
    setFailed(false);
    load().then(setGroups, () => setFailed(true));
  }
  useEffect(() => {
    let isGone = false;
    load().then(
      (list) => {
        if (isGone) return;
        setGroups(list);
        setRecent(store.read("recent-emoji").split(" ").filter(Boolean));
        setTone(Math.max(toneNames.indexOf(store.read("emoji-tone")), 0));
      },
      () => !isGone && setFailed(true),
    );
    return () => {
      isGone = true;
    };
  }, []);
  useEffect(() => {
    // Phones would open their keyboard over the list.
    if (autoFocus && !matchMedia("(pointer: coarse)").matches) input.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const shown = useMemo<Group[]>(() => {
    if (!groups) return [];
    if (query.trim()) return [{ id: "found", name: "Results", list: search(groups, query) }].filter(({ list }) => list.length);
    const all = new Map(groups.flatMap(({ list }) => list.map((item) => [item.emoji, item] as const)));
    const first = [...new Set([...recent, ...suggested])].slice(0, columns * 2).flatMap((emoji) => all.get(emoji) ?? []);
    return first.length ? [{ id: "recent", name: "Often used", list: first }, ...groups] : groups;
  }, [groups, query, recent, suggested]);
  const starts = shown.map((_, index) => shown.slice(0, index).reduce((sum, { list }) => sum + list.length, 0));
  const total = shown.reduce((sum, { list }) => sum + list.length, 0);
  const at = (place: number) => {
    const group = starts.findLastIndex((start) => start <= place);
    return shown[group]?.list[place - starts[group]];
  };
  const active = marked >= 0 ? at(marked) : undefined;
  const currentGroup = shown.some((group) => group.id === current) ? current : shown[0]?.id;

  const refresh = (item: Emoji) => (item.hasTones ? withTone(item.emoji, tones[tone]) : item.emoji);

  function pick(item: Emoji) {
    const next = [item.emoji, ...store.read("recent-emoji").split(" ").filter((one) => one && one !== item.emoji)].slice(0, columns * 2);
    // The list on screen stays as it is, so nothing moves under the pointer while people pick several.
    store.write("recent-emoji", next.join(" "));
    onPick({ emoji: refresh(item), name: item.name });
  }

  function mark(place: number) {
    setMarked(place);
    requestAnimationFrame(() => box.current?.querySelector(`[data-place="${place}"]`)?.scrollIntoView({ block: "nearest" }));
  }

  /** Up and down stay in the same column, also when a group ends with a short row. */
  function step(rows: 1 | -1) {
    if (marked < 0) return 0;
    const group = starts.findLastIndex((start) => start <= marked);
    const place = marked - starts[group];
    const column = place % columns;
    const { length } = shown[group].list;
    if (rows > 0) {
      if (Math.floor(place / columns) < Math.floor((length - 1) / columns)) return starts[group] + Math.min(place + columns, length - 1);
      return group + 1 < shown.length ? starts[group + 1] + Math.min(column, shown[group + 1].list.length - 1) : marked;
    }
    if (place >= columns) return marked - columns;
    if (!group) return -1;
    const above = shown[group - 1].list.length;
    return starts[group - 1] + Math.min(Math.floor((above - 1) / columns) * columns + column, above - 1);
  }

  function press(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    const { key } = event;
    if (key === "Escape" && query) {
      // The first press clears the search. The next one closes the popover around it.
      event.preventDefault();
      event.stopPropagation();
      return type("");
    }
    if (!total) return;
    if (key === "ArrowDown") mark(step(1));
    else if (key === "ArrowUp" && marked >= 0) mark(step(-1));
    // Without a marked emoji, left and right move the cursor in the text.
    else if (key === "ArrowRight" && marked >= 0 && !event.shiftKey) mark(Math.min(marked + 1, total - 1));
    else if (key === "ArrowLeft" && marked >= 0 && !event.shiftKey) mark(marked - 1);
    else if (key === "Enter" && active) pick(active);
    else return;
    event.preventDefault();
  }

  function type(text: string) {
    setQuery(text);
    setMarked(text.trim() ? 0 : -1);
    box.current?.scrollTo({ top: 0 });
  }

  function jump(group: string) {
    if (query) type("");
    setMarked(-1);
    requestAnimationFrame(() => {
      const target = box.current?.querySelector<HTMLElement>(`[data-group="${group}"]`);
      if (target) box.current?.scrollTo({ top: target.offsetTop });
      setCurrent(group);
    });
  }

  return (
    <div data-slot="emoji-picker" className={cn("relative flex h-100 max-h-(--available-height,none) w-78 max-w-full flex-col text-sm", className)} {...props}>
      <div className="relative p-2 pb-1">
        <Icon path="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4" className="pointer-events-none absolute top-4.5 start-4.5 mt-0.5 size-4 text-muted-foreground" />
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-label="Search emoji"
          aria-expanded="true"
          aria-controls={`${id}list`}
          aria-autocomplete="list"
          aria-activedescendant={active ? `${id}${marked}` : undefined}
          placeholder="Search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => type(event.target.value)}
          onKeyDown={press}
          className="h-8 pointer-coarse:h-9 w-full rounded-md border border-input bg-background ps-8.5 pe-3 text-base outline-ring placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:-outline-offset-1 sm:text-sm"
        />
      </div>

      <div role="group" aria-label="Kinds of emoji" className="flex justify-between border-b px-2">
        {(query ? groups ?? [] : shown).map((group) => (
          <button
            key={group.id}
            type="button"
            title={group.name}
            aria-label={group.name}
            aria-current={!query && group.id === currentGroup ? "true" : undefined}
            onClick={() => jump(group.id)}
            className="relative grid h-9 min-w-6 flex-1 cursor-pointer place-items-center rounded-sm text-muted-foreground outline-ring transition-colors after:absolute after:inset-x-1 after:-bottom-px after:h-0.5 after:scale-x-0 after:bg-foreground after:transition-transform hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current]:text-foreground aria-[current]:after:scale-x-100 motion-reduce:after:transition-none"
          >
            <Icon path={icons[group.id]} className="size-4.5" />
          </button>
        ))}
      </div>

      <div
        ref={box}
        id={`${id}list`}
        role="listbox"
        aria-label="Emoji"
        aria-busy={!groups && !failed}
        onScroll={({ currentTarget }) => {
          const heads = [...currentTarget.querySelectorAll<HTMLElement>("[data-group]")];
          const last = heads.findLast((head) => head.offsetTop <= currentTarget.scrollTop + 8);
          if (last && !query) setCurrent(last.dataset.group ?? "");
        }}
        onPointerMove={(event) => {
          const place = (event.target as HTMLElement).dataset.place;
          if (event.pointerType === "mouse" && place && Number(place) !== marked) setMarked(Number(place));
        }}
        onClick={(event) => {
          const place = (event.target as HTMLElement).dataset.place;
          const item = place && at(Number(place));
          if (item) pick(item);
        }}
        // The search field keeps the focus, so people can go on typing.
        onMouseDown={(event) => (event.target as HTMLElement).dataset.place && event.preventDefault()}
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2"
      >
        {!groups && !failed && <div aria-hidden="true" className="mt-9 h-60 animate-pulse bg-[radial-gradient(circle,var(--color-muted)_0.75rem,transparent_0.8rem)] bg-[length:12.5%_2.25rem] motion-reduce:animate-none" />}
        {shown.map((group, index) => (
          <EmojiGroupList
            key={group.id}
            id={id}
            group={group}
            start={starts[index]}
            tone={tones[tone]}
            marked={marked >= starts[index] && marked < starts[index] + group.list.length ? marked : -1}
          />
        ))}
      </div>
      {groups && !shown.length && (
        <p className="absolute inset-x-6 top-36 text-center text-muted-foreground">No emoji for “{query.trim()}”. Try another word.</p>
      )}
      {failed && (
        <p role="alert" className="absolute inset-x-6 top-36 text-center text-muted-foreground">
          The emoji did not load.{" "}
          <button type="button" onClick={start} className="cursor-pointer text-foreground underline underline-offset-4 outline-ring focus-visible:outline-2">
            Try again
          </button>
        </p>
      )}
      <p role="status" className="sr-only">
        {query && groups ? `${total} emoji` : ""}
      </p>

      <EmojiFooter
        name={active?.name}
        shown={active && refresh(active)}
        tone={tone}
        isOpen={picksTone}
        onOpenChange={setPicksTone}
        onTone={(next) => {
          setTone(next);
          store.write("emoji-tone", toneNames[next]);
          setPicksTone(false);
        }}
      />
    </div>
  );
}

// Moving over the list draws only the group with the marked emoji again.
const EmojiGroupList = memo(function EmojiGroupList({ id, group, start, tone, marked }: { id: string; group: Group; start: number; tone: string; marked: number }) {
  return (
    <div
      role="group"
      aria-labelledby={`${id}${group.id}`}
      data-group={group.id}
      // The browser skips what is off screen. The height keeps the scrollbar right.
      style={{ containIntrinsicBlockSize: `auto ${Math.ceil(group.list.length / columns) * 2.25 + 2}rem` }}
      className="[content-visibility:auto]"
    >
      <p id={`${id}${group.id}`} className="flex h-8 items-end px-1 pb-1.5 text-xs font-medium text-muted-foreground">
        {group.name}
      </p>
      <div role="presentation" className="grid grid-cols-8">
        {group.list.map((item, index) => (
          <span
            key={item.emoji}
            id={`${id}${start + index}`}
            role="option"
            aria-label={item.name}
            aria-selected={start + index === marked}
            data-place={start + index}
            className="grid h-9 cursor-pointer place-items-center rounded-md text-2xl leading-none select-none aria-selected:bg-accent"
          >
            {item.hasTones ? withTone(item.emoji, tone) : item.emoji}
          </span>
        ))}
      </div>
    </div>
  );
});

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

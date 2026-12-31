"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { type ChangeEvent, type ComponentProps, type CompositionEvent, type KeyboardEvent, type Ref, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { findSearch, type MentionItem, type MentionLists, type MentionSearch, plain, useMentionOptions } from "@/components/presets/mention-input-options";
import { toneOf } from "@/components/presets/mention-input-text";
import { checkMentions, endOf, type Mention, type MentionValue, moveMentions, noMentions, splitMentions } from "@/components/presets/mention-input-value";
import { createMark } from "@/components/presets/prompt-names";
import { cn } from "@/lib/utils";

export type { Mention, MentionItem, MentionLists, MentionValue };

export interface MentionInputProps extends Omit<ComponentProps<"textarea">, "value" | "defaultValue" | "onChange" | "children" | "ref"> {
  /** One list for each sign, such as { "@": { label: "People", items: people } }. */
  lists: MentionLists;
  /** The text and who is named in it. */
  value?: MentionValue;
  defaultValue?: MentionValue;
  onValueChange?: (value: MentionValue) => void;
  /** Enter sends the form around the box, and Shift + Enter makes a line. Without it, Ctrl or ⌘ + Enter sends. */
  enterSends?: boolean;
  /** Where the list opens when there is room. */
  side?: "top" | "bottom";
  /** Changes the box around the text. */
  className?: string;
  /** The text field. */
  ref?: Ref<HTMLTextAreaElement>;
}

/** Stands in the list when the server did not answer. */
const again: MentionItem = { id: "", name: "Try again" };
const isFinger = () => matchMedia("(pointer: coarse)").matches;

export function MentionInput({
  lists,
  value: controlled,
  defaultValue = noMentions,
  onValueChange,
  enterSends = false,
  side = "bottom",
  className,
  ref,
  name,
  form,
  required,
  disabled,
  readOnly,
  placeholder,
  onKeyDown,
  onBlur,
  ...props
}: MentionInputProps) {
  const field = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => field.current!);
  const [[setMark, mark]] = useState(createMark);
  // On a phone the list is as wide as the field and opens under all of it, so no edge of the field is covered.
  const [place] = useState(() => ({
    getBoundingClientRect() {
      const box = field.current?.parentElement?.getBoundingClientRect();
      return box && matchMedia("(width < 40rem)").matches ? box : mark.getBoundingClientRect();
    },
  }));
  const [inner, setInner] = useState(defaultValue);
  const value = controlled ?? inner;
  const current = useMemo(() => ({ text: value.text, mentions: checkMentions(value) }), [value]);
  const [search, setSearch] = useState<MentionSearch>();
  const [dismissed, setDismissed] = useState<number>();
  const highlighted = useRef<MentionItem>(undefined);

  const latest = useRef(current);
  /** The mentions each earlier text had, because undo of the browser only brings the text back. */
  const past = useRef(new Map<string, Mention[]>());
  const adding = useRef<Mention>(undefined);
  /** The place after the space that a picked name brought along. */
  const ownSpace = useRef<number>(undefined);
  const caret = useRef({ from: 0, to: 0 });
  const isComposing = useRef(false);

  const list = search && lists[search.sign];
  const { options, waiting, problem, retry } = useMentionOptions(list, search);
  const shown = problem ? [again] : options;
  const isOpen = search !== undefined && search.start !== dismissed && (waiting || shown.length > 0);

  function setValue(next: MentionValue) {
    latest.current = { text: next.text, mentions: checkMentions(next) };
    setInner(next);
    onValueChange?.(next);
  }

  function change(event: ChangeEvent<HTMLTextAreaElement> | CompositionEvent<HTMLTextAreaElement>) {
    const { value: text, selectionStart, selectionEnd } = event.currentTarget;
    const how = (event.nativeEvent as InputEvent).inputType ?? "";
    if (text === latest.current.text) return;
    ownSpace.current = undefined;
    const { mentions, left } = moveMentions(latest.current, text, selectionStart);
    const isHistory = how.startsWith("history");
    const added = adding.current;
    let next = { text, mentions };
    if (isHistory) next = { text, mentions: past.current.get(text) ?? mentions };
    // A box with a maxLength may have cut the name.
    else if (added && text.startsWith(added.sign + added.name, added.start)) next = { text, mentions: [...mentions, added].sort((a, b) => a.start - b.start) };
    caret.current = { from: selectionStart, to: selectionEnd };
    setValue(next);

    const found = isHistory || added || /paste|drop/i.test(how) ? undefined : findSearch(next, selectionStart, lists);
    setSearch(found);
    if (found?.start !== dismissed) setDismissed(undefined);

    // Some ways to delete, such as a whole word, take only a part of a name. The rest goes with it.
    if (left && !isHistory && !isComposing.current) queueMicrotask(() => write("", left.start, left.end));
  }

  /** Types into the field. The old command is the only way that keeps undo working. Without it the text is set directly. */
  function write(words: string, from: number, to: number) {
    const element = field.current;
    if (!element) return;
    element.focus();
    element.setSelectionRange(from, to);
    if (document.execCommand(words ? "insertText" : "delete", false, words)) return;
    const { text } = latest.current;
    const next = text.slice(0, from) + words + text.slice(to);
    const { mentions } = moveMentions(latest.current, next, from + words.length);
    flushSync(() => setValue({ text: next, mentions: adding.current ? [...mentions, adding.current] : mentions }));
    element.setSelectionRange(from + words.length, from + words.length);
  }

  function pick(item: MentionItem) {
    if (item === again) return retry();
    const element = field.current;
    if (!element || !search) return;
    // Words that are still being composed are finished first.
    if (isComposing.current) element.blur();
    const { text } = latest.current;
    const { sign, start } = search;
    const called = item.name.trim().replace(/\s+/g, " ");
    let end = Math.max(start + 1, element.selectionStart);
    // With the caret inside a name that was typed before, all of it is replaced.
    const rest = text.slice(end).match(/^[\p{L}\p{N}]+/u)?.[0] ?? "";
    if (rest && ` ${plain(called)}`.includes(` ${plain(text.slice(start + 1, end) + rest)}`)) end += rest.length;
    const hasSpace = /^\s/.test(text.slice(end));
    adding.current = { sign, id: item.id, name: called, start };
    write(sign + called + (hasSpace ? "" : " "), start, end);
    adding.current = undefined;
    ownSpace.current = hasSpace ? undefined : element.selectionStart;
    if (hasSpace) element.setSelectionRange(start + 2 + called.length, start + 2 + called.length);
    setSearch(undefined);
  }

  /** Keeps the caret out of the names, so each of them is one thing. */
  function settle(byMouse = false) {
    const element = field.current;
    const { text, mentions } = latest.current;
    if (!element || document.activeElement !== element || isComposing.current || element.value !== text) return;
    const { selectionStart: from, selectionEnd: to } = element;
    const last = caret.current;
    const inside = (place: number) => mentions.find((mention) => place > mention.start && place < endOf(mention));
    const next = { from, to };
    if (from === to) {
      const mention = inside(from);
      if (mention) {
        const [left, right] = [mention.start, endOf(mention)];
        const isNearLeft = from - left < right - from;
        // An arrow key goes through to the other side, a press goes to the near one.
        next.from = next.to = !byMouse && last.from === left ? right : !byMouse && last.to === right ? left : isNearLeft ? left : right;
      }
    } else if (!isFinger()) {
      const [first, second] = [inside(from), inside(to)];
      if (first) next.from = !byMouse && last.from === first.start ? endOf(first) : first.start;
      if (second) next.to = !byMouse && last.to === endOf(second) && last.from !== last.to ? second.start : endOf(second);
      if (next.from > next.to) next.from = next.to;
    }
    if (next.from !== from || next.to !== to) element.setSelectionRange(next.from, next.to, element.selectionDirection);
    caret.current = next;
    // The list belongs to the place where people type. It closes when they go away from there.
    const found = next.from === next.to ? findSearch(latest.current, next.from, lists) : undefined;
    setSearch((now) => (now && found?.start === now.start ? (found.query === now.query ? now : found) : undefined));
  }

  /** Deletes a whole name with one press, and puts a comma or a point right behind a name. */
  function beforeInput(event: InputEvent) {
    const { selectionStart: at, selectionEnd } = event.target as HTMLTextAreaElement;
    if (at === ownSpace.current && at === selectionEnd && event.inputType === "insertText" && /^[.,;:!?)\]'’]$/.test(event.data ?? "")) {
      event.preventDefault();
      return write(event.data!, at - 1, at);
    }
    const way = /^delete(?:Content|Word)(Backward|Forward)$/.exec(event.inputType)?.[1];
    if (!way || at !== selectionEnd || isComposing.current) return;
    const mention = latest.current.mentions.find((one) => (way === "Backward" ? at > one.start && at <= endOf(one) : at >= one.start && at < endOf(one)));
    if (!mention) return;
    event.preventDefault();
    write("", mention.start, endOf(mention));
  }

  const now = useRef({ settle, beforeInput, setValue, defaultValue });
  useLayoutEffect(() => {
    latest.current = current;
    now.current = { settle, beforeInput, setValue, defaultValue };
  });
  useEffect(() => {
    past.current.delete(current.text);
    past.current.set(current.text, current.mentions);
    if (past.current.size > 500) past.current.delete(past.current.keys().next().value!);
  }, [current]);

  useEffect(() => {
    const element = field.current;
    if (!element) return;
    const events = new AbortController();
    const { signal } = events;
    let isPressed = false;
    element.addEventListener("beforeinput", (event) => now.current.beforeInput(event), { signal });
    element.addEventListener("pointerdown", ({ pointerType }) => (isPressed = pointerType === "mouse"), { signal });
    const release = () => {
      if (!isPressed) return;
      isPressed = false;
      setTimeout(() => now.current.settle(true));
    };
    document.addEventListener("pointerup", release, { signal });
    document.addEventListener("pointercancel", release, { signal });
    // While people drag over text, the browser needs the selection for itself.
    document.addEventListener("selectionchange", () => !isPressed && now.current.settle(), { signal });
    // The form gets who was named next to the text.
    element.form?.addEventListener(
      "formdata",
      ({ formData }) => element.name && !element.matches(":disabled") && formData.set(`${element.name}-mentions`, JSON.stringify(latest.current.mentions)),
      { signal },
    );
    element.form?.addEventListener("reset", () => setTimeout(() => now.current.setValue(now.current.defaultValue)), { signal });
    return () => events.abort();
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement> & { preventBaseUIHandler: () => void }) {
    const { key, shiftKey, altKey } = event;
    // While people write Japanese or Chinese, Enter picks a word.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return event.preventBaseUIHandler();
    const isMod = event.metaKey || event.ctrlKey;
    if (isOpen && !shiftKey && !altKey && !isMod) {
      if (key === "Escape") return;
      if (waiting && key === "Enter") {
        // Somebody is about to be named. A new line or sending now would be a surprise.
        event.preventDefault();
        return event.preventBaseUIHandler();
      }
      if (!waiting && ["ArrowUp", "ArrowDown", "Enter"].includes(key)) return;
      if (!waiting && key === "Tab" && highlighted.current) {
        event.preventDefault();
        return pick(highlighted.current);
      }
    }
    // The list only gets the keys it needs. All others belong to the text.
    event.preventBaseUIHandler();
    onKeyDown?.(event);
    if (event.defaultPrevented || key !== "Enter" || !event.currentTarget.form) return;
    // Phones have no Shift + Enter, so there Enter makes a line and the button sends.
    if (!isMod && (!enterSends || shiftKey || altKey || isFinger())) return;
    event.preventDefault();
    event.currentTarget.form.requestSubmit();
  }

  return (
    <Autocomplete.Root
      items={shown}
      itemToStringValue={(item: MentionItem) => item.name}
      mode="none"
      autoHighlight="always"
      open={isOpen}
      onOpenChange={(open, { reason }) => {
        // All other ways to close follow from the text and the caret.
        if (!open && (reason === "escape-key" || reason === "outside-press")) setDismissed(search?.start);
      }}
      onItemHighlighted={(item) => {
        highlighted.current = item;
      }}
      value={current.text}
      {...{ name, form, required, disabled, readOnly }}
    >
      <div
        data-slot="mention-input"
        className={cn(
          "relative grid max-h-72 min-h-24 w-full min-w-0 cursor-text overflow-y-auto rounded-md border border-input bg-background text-base leading-6 outline-ring transition-colors [scrollbar-width:thin] sm:text-sm sm:leading-5.5",
          "*:data-text:col-start-1 *:data-text:row-start-1 *:data-text:px-3 *:data-text:py-2 *:data-text:wrap-break-word *:data-text:whitespace-pre-wrap",
          "hover:not-has-[:disabled]:border-ring/30 has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:-outline-offset-1",
          "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:outline-destructive",
          // On a phone the open list lies over the hint, and a piece of it would look out at the round corner.
          isOpen && "max-sm:[&~[data-slot=field-description]]:invisible",
          className,
        )}
      >
        {/* The same text behind the field. It gives the box its height, marks the names, and shows the list where to open. */}
        <div data-text aria-hidden="true" className="pointer-events-none min-w-0 text-transparent select-none">
          {current.text ? (
            <>
              <Marked value={current} to={isOpen ? search.start : current.text.length} />
              {isOpen && (
                <>
                  <span ref={setMark}>{current.text[search.start]}</span>
                  <Marked value={current} from={search.start + 1} />
                </>
              )}
            </>
          ) : (
            placeholder
          )}{" "}
        </div>
        <Autocomplete.Input
          ref={field as never}
          render={<textarea rows={1} />}
          role={isOpen ? "combobox" : undefined}
          aria-expanded={isOpen || undefined}
          aria-haspopup={isOpen ? "listbox" : undefined}
          aria-autocomplete={isOpen ? "list" : undefined}
          autoComplete="on"
          dir="auto"
          placeholder={placeholder}
          {...(props as Autocomplete.Input.Props)}
          data-text=""
          onChange={change as never}
          onKeyDown={handleKeyDown as never}
          onCompositionStart={() => {
            isComposing.current = true;
          }}
          onCompositionEnd={(event) => {
            isComposing.current = false;
            // Firefox reports the last letters after this event, which is too late for a controlled field.
            change(event as never);
          }}
          onBlur={(event) => {
            onBlur?.(event as never);
            setSearch(undefined);
          }}
          className="w-full min-w-0 resize-none overflow-hidden bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
      </div>
      <span role="status" className="sr-only">
        {isOpen && (waiting ? "Searching" : (problem ?? `${list?.label}, ${options.length}`))}
      </span>
      <Autocomplete.Portal>
        <Autocomplete.Positioner anchor={place} side={side} align="start" sideOffset={6} collisionPadding={8} className="z-50 outline-hidden">
          <Autocomplete.Popup
            data-slot="mention-list"
            className="w-72 max-w-(--available-width) max-sm:w-(--anchor-width) origin-(--transform-origin) rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.95] data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            {(waiting || problem) && <p className={cn("px-4 pt-3 pb-1.5 text-sm text-pretty text-muted-foreground last:pb-3", problem && "text-destructive")}>{problem ?? "Searching…"}</p>}
            <Autocomplete.List aria-label={list?.label ?? "Options"} className="max-h-[min(17rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-hidden empty:hidden">
              {(item: MentionItem) => (
                <Autocomplete.Item
                  key={item.id}
                  value={item}
                  onClick={() => pick(item)}
                  className="flex min-h-8 cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground pointer-coarse:min-h-11"
                >
                  {item !== again && list?.icon && (
                    <span aria-hidden="true" className="flex shrink-0">
                      {list.icon(item)}
                    </span>
                  )}
                  <span className="max-w-[75%] shrink-0 truncate font-medium">{item.name}</span>
                  {item.description && <span className="min-w-0 truncate text-muted-foreground">{item.description}</span>}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}

/** A piece of the text, with a soft background behind the names. The field above it draws the letters. */
function Marked({ value, from = 0, to = value.text.length }: { value: MentionValue; from?: number; to?: number }) {
  const mentions = value.mentions.filter(({ start }) => start >= from && start < to).map((mention) => ({ ...mention, start: mention.start - from }));
  return splitMentions({ text: value.text.slice(from, to), mentions }).map((part, index) =>
    typeof part === "string" ? (
      part
    ) : (
      <mark key={index} className={cn("-mx-px rounded-[0.35em] box-decoration-clone px-px py-0.5", toneOf(part.sign), "text-transparent")}>
        {part.sign + part.name}
      </mark>
    ),
  );
}

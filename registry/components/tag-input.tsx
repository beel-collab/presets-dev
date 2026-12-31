"use client";

import { Combobox } from "@base-ui/react/combobox";
import { type ClipboardEvent, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useFormReset } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface TagInputProps extends Omit<Combobox.Input.Props, "className" | "value" | "defaultValue" | "onValueChange"> {
  /** The tags. Text that is not a tag yet is not in it. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Returns what is wrong with a tag, such as “lena@” is not a full email. Returns nothing when it is fine. */
  validate?: (tag: string) => string | undefined;
  /** What ends a tag, while typing and in pasted text. */
  separator?: RegExp;
  /** The form field name. The form gets one entry for each tag. */
  name?: string;
  required?: boolean;
  className?: string;
}

const isSame = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function TagInput({
  value: controlled,
  defaultValue = [],
  onValueChange,
  validate,
  separator = /[,;\t\r\n]+/,
  name,
  required,
  disabled,
  readOnly,
  placeholder,
  className,
  ref,
  ...props
}: TagInputProps) {
  const [inner, setInner] = useState(defaultValue);
  const tags = controlled ?? inner;
  const [firstTags] = useState(tags);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [news, setNews] = useState("");
  const [pointed, setPointed] = useState<{ tag: string }>();
  const root = useRef<HTMLDivElement>(null);
  const input = useFormReset<HTMLInputElement>(ref, () => {
    setInner(defaultValue);
    setText("");
    setError("");
    setNews("");
  });
  const pressing = useRef(false);
  const errorId = useId();

  function change(next: string[]) {
    setInner(next);
    onValueChange?.(next);
  }

  /** Adds what is right, points at what is there already, and leaves what is wrong in the input. */
  function add(typed: string[], rest = "") {
    const added: string[] = [];
    const wrong: string[] = [];
    let known = "";
    for (const tag of typed.map((one) => one.trim()).filter(Boolean)) {
      const same = [...tags, ...added].find((one) => isSame(one, tag));
      if (same) known ||= same;
      else if (validate?.(tag)) wrong.push(tag);
      else added.push(tag);
    }
    if (added.length) change([...tags, ...added]);
    if (known) setPointed({ tag: known });
    setText([...wrong, rest].filter(Boolean).join(", "));
    setError(wrong.length > 1 ? `${wrong.length} of these are not right. ${validate?.(wrong[0])}` : wrong.length ? (validate?.(wrong[0]) ?? "") : "");
    setNews([added.length && `Added ${added.length > 3 ? `${added.length} tags` : added.join(", ")}.`, known && `${known} is already there.`].filter(Boolean).join(" "));
    return wrong.length === 0;
  }

  function type(next: string) {
    const parts = next.split(separator);
    // While something wrong is being fixed, its commas stay.
    if (parts.length > 1 && !error) add(parts.slice(0, -1), parts[parts.length - 1].trimStart());
    else {
      setText(next);
      if (!next.trim() || (error && next.split(separator).every((one) => !one.trim() || !validate?.(one.trim())))) setError("");
    }
  }

  function paste(event: ClipboardEvent<HTMLInputElement>) {
    const { value, selectionStart, selectionEnd } = event.currentTarget;
    const pasted = event.clipboardData.getData("text");
    if (readOnly || !separator.test(pasted.trim())) return;
    event.preventDefault();
    add((value.slice(0, selectionStart ?? 0) + pasted + value.slice(selectionEnd ?? 0)).split(separator));
  }

  function edit(tag: string) {
    if (disabled || readOnly || !add(text.split(separator))) return;
    change(tags.filter((one) => one !== tag));
    setText(tag);
    input.current?.focus();
  }

  function leave() {
    if (!text.trim()) return;
    // A new tag can make the box taller and move the button people are pressing. So it waits until they let go.
    if (pressing.current) window.addEventListener("mouseup", () => flushSync(() => add(text.split(separator))), { once: true, capture: true });
    else add(text.split(separator));
  }

  function press(event: KeyboardEvent<HTMLInputElement> & { preventBaseUIHandler: () => void }) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && text.trim()) {
      event.preventDefault();
      if (!add(text.split(separator))) input.current?.select();
    }
    if (event.key === "Backspace" && !text) {
      event.preventBaseUIHandler();
      // The first press selects the last tag. Holding the key down while clearing text stops here.
      const chips = root.current?.querySelectorAll<HTMLElement>("[data-tag]");
      if (!event.repeat && !readOnly) chips?.[chips.length - 1]?.focus();
    }
    // Base UI would remove all tags.
    if (event.key === "Escape") event.preventBaseUIHandler();
  }

  // With many tags the box scrolls. Keep the place where people type in view.
  useEffect(() => {
    if (document.activeElement === input.current) input.current?.scrollIntoView({ block: "nearest" });
  }, [input, tags.length]);

  useEffect(() => {
    if (!pointed) return;
    root.current?.querySelector("[data-pointed]")?.scrollIntoView({ block: "nearest" });
    const timer = setTimeout(() => setPointed(undefined), 900);
    return () => clearTimeout(timer);
  }, [pointed]);

  useEffect(() => {
    const track = (event: MouseEvent) => {
      pressing.current = event.type === "mousedown";
    };
    window.addEventListener("mousedown", track, true);
    window.addEventListener("mouseup", track, true);
    return () => {
      window.removeEventListener("mousedown", track, true);
      window.removeEventListener("mouseup", track, true);
    };
  }, []);

  // Sending the form would lose the text that is not a tag, so it waits until that is fixed.
  useEffect(() => {
    const form = input.current?.form;
    if (!error || !form) return;
    function stop(event: SubmitEvent) {
      event.preventDefault();
      event.stopPropagation();
      input.current?.focus();
    }
    form.addEventListener("submit", stop, true);
    return () => form.removeEventListener("submit", stop, true);
  }, [input, error]);

  return (
    <Combobox.Root<string, true>
      multiple
      open={false}
      value={tags}
      onValueChange={change}
      inputValue={text}
      onInputValueChange={(next, details) => {
        if (details.reason === "input-change") type(next);
      }}
      name={name}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
    >
      <div ref={root} data-slot="tag-input" className={cn("w-full min-w-0", className)}>
        <Combobox.InputGroup
          className={cn(
            "max-h-36 min-h-8 pointer-coarse:min-h-9 cursor-text overflow-y-auto rounded-md border border-input bg-background p-0.75 pointer-coarse:p-1.25 transition-colors",
            "outline-ring not-data-disabled:hover:border-ring/30 has-[input:focus]:outline-2 has-[input:focus]:-outline-offset-1 has-aria-invalid:border-destructive has-aria-invalid:outline-destructive data-disabled:cursor-not-allowed data-disabled:opacity-50",
          )}
        >
          <Combobox.Chips aria-label={tags.length ? "Tags. Backspace removes one, Enter changes it" : undefined} className="flex flex-wrap items-center gap-1">
            {tags.map((tag) => (
              <Combobox.Chip
                key={tag}
                role="group"
                aria-label={tag}
                data-slot="tag-input-tag"
                data-tag={tag}
                data-pointed={pointed?.tag === tag || undefined}
                onDoubleClick={() => edit(tag)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    event.preventBaseUIHandler();
                    edit(tag);
                  } else if (event.repeat && (event.key === "Backspace" || event.key === "Delete")) event.preventBaseUIHandler();
                }}
                className={cn(
                  "group flex h-6 max-w-full min-w-0 cursor-default items-center rounded-sm bg-secondary pl-2 text-xs font-medium text-secondary-foreground outline-hidden select-none data-disabled:pr-2 data-readonly:pr-2",
                  "transition-[opacity,scale,background-color,color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                  "focus:bg-primary focus:text-primary-foreground data-pointed:scale-105 data-pointed:bg-primary data-pointed:text-primary-foreground motion-reduce:data-pointed:scale-100",
                  tags !== firstTags && "starting:scale-90 starting:opacity-0",
                )}
              >
                <span className="truncate">{tag}</span>
                <Combobox.ChipRemove
                  aria-label={`Remove ${tag}`}
                  className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground group-focus:text-inherit group-data-pointed:text-inherit hover:text-foreground group-data-readonly:hidden data-disabled:hidden"
                >
                  <svg className="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </Combobox.ChipRemove>
              </Combobox.Chip>
            ))}
            <Combobox.Input
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              {...props}
              ref={input}
              placeholder={tags.length ? undefined : placeholder}
              // A plain text box. Base UI would call it a combobox, but there is no list.
              role="textbox"
              aria-expanded={undefined}
              aria-haspopup={undefined}
              aria-autocomplete={undefined}
              aria-controls={undefined}
              {...(error && { "aria-invalid": true, "aria-errormessage": errorId })}
              onPaste={paste}
              onKeyDown={press}
              onBlur={(event) => {
                props.onBlur?.(event);
                leave();
              }}
              className={cn(
                // 16px text on phones stops iOS from zooming in when the input is focused.
                "h-6 flex-1 bg-transparent px-1.5 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed sm:text-sm",
                // Without text it needs little room, so it does not start an empty line below the tags.
                text ? "min-w-16" : "min-w-3",
                // A line of its own, so people see what is wrong.
                error && "basis-full",
              )}
            />
          </Combobox.Chips>
        </Combobox.InputGroup>
        <p id={errorId} role="alert" className="mt-2 text-xs break-words text-destructive empty:hidden">
          {error}
        </p>
        <span role="status" className="sr-only">
          {news}
        </span>
      </div>
    </Combobox.Root>
  );
}

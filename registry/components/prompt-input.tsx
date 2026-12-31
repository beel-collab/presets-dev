"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Toggle } from "@base-ui/react/toggle";
import { type ComponentProps, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { FileChip } from "@/components/presets/file-chip";
import { createMark, findSearch, markNames, type PromptOption } from "@/components/presets/prompt-names";
import { type FileRules, usePromptFiles } from "@/components/presets/use-prompt-files";
import { cn } from "@/lib/utils";

export type { PromptOption };

export interface Prompt {
  text: string;
  files: File[];
  /** The command at the start of the text, if there is one. */
  command?: PromptOption;
  /** Everything from the mentions list that is still in the text. */
  mentions: PromptOption[];
}

export interface PromptInputProps extends Omit<ComponentProps<"form">, "defaultValue" | "onSubmit"> {
  /** Called when people send. Return a promise. When it fails, the text and files come back into the box. */
  onSend: (prompt: Prompt) => unknown;
  /** The AI is answering. Send turns into stop, and people can go on typing. */
  busy?: boolean;
  onStop?: () => void;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** Names the box for screen readers. */
  label?: string;
  /** Shows a list when the text starts with /. */
  commands?: PromptOption[];
  /** Shows a list after an @. */
  mentions?: PromptOption[];
  /** Lets people add files. Use {} for the default limits. */
  files?: FileRules;
  /** Files that are already in the box, such as from a saved draft. */
  defaultFiles?: File[];
  /** Tools in the bottom row, such as PromptToggle or a model choice. Use className="ms-auto" to put one next to the send button. */
  children?: ReactNode;
}

export function PromptInput({
  onSend,
  busy = false,
  onStop,
  value,
  defaultValue = "",
  onValueChange,
  placeholder = "Ask anything",
  label = "Message",
  commands = [],
  mentions = [],
  files: fileRules,
  defaultFiles,
  children,
  className,
  ...props
}: PromptInputProps) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [[setMark, mark]] = useState(createMark);
  const highlighted = useRef<PromptOption>(undefined);
  const [ownText, setOwnText] = useState(defaultValue);
  const [caret, setCaret] = useState(0);
  const [dismissed, setDismissed] = useState<number>();
  const [failed, setFailed] = useState(false);
  const { files, problem, dragging, add, remove, take, putBack, letGo, dropProps } = usePromptFiles(fileRules, defaultFiles);

  const text = value ?? ownText;
  const latest = useRef(text);
  useEffect(() => {
    latest.current = text;
  }, [text]);
  const search = findSearch(text, caret, commands, mentions);
  const isOpen = search !== undefined && search.start !== dismissed;
  const canSend = text.trim() !== "" || files.length > 0;

  function setText(next: string) {
    latest.current = next;
    setOwnText(next);
    onValueChange?.(next);
  }

  async function send() {
    if (!canSend || busy) return;
    const sent = take();
    const command = commands.find(({ name }) => text.trimStart().split(/\s/, 1)[0] === `/${name}`);
    setText("");
    setFailed(false);
    try {
      await onSend({
        text: text.trim(),
        files: sent.map(({ file }) => file),
        command,
        mentions: mentions.filter(({ name }) => text.includes(`@${name}`)),
      });
      letGo(sent);
    } catch {
      setFailed(true);
      putBack(sent);
      // People may have started on the next message.
      setText(latest.current ? `${text}\n${latest.current}` : text);
    }
  }

  function pick(option: PromptOption) {
    const element = field.current;
    if (!element || !search) return;
    const insert = `${search.sign}${option.name} `;
    element.focus();
    element.setSelectionRange(search.start, search.end);
    // The old command is the only way that keeps undo working. Without it the text is set directly.
    if (!document.execCommand("insertText", false, insert)) setText(text.slice(0, search.start) + insert + text.slice(search.end));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement> & { preventBaseUIHandler?: () => void }) {
    const isPicking = isOpen && ["ArrowUp", "ArrowDown", "Enter", "Escape"].includes(event.key);
    // The list only gets the keys it needs. All others belong to the text.
    if (!isPicking) event.preventBaseUIHandler?.();
    // While people write Japanese or Chinese, Enter picks a word.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (isOpen && event.key === "Tab" && !event.shiftKey && highlighted.current) {
      event.preventDefault();
      pick(highlighted.current);
    }
    if (isPicking || event.key !== "Enter" || event.shiftKey || event.altKey) return;
    // Phones have no Shift + Enter, so there Enter makes a line and the button sends.
    if (matchMedia("(pointer: coarse)").matches && !event.metaKey && !event.ctrlKey) return;
    event.preventDefault();
    send();
  }

  return (
    <form
      data-slot="prompt-input"
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
      onMouseDown={(event) => {
        // The whole box works like the text field, not only the line with text.
        const target = event.target as Element;
        const control = target.closest("button, a, input, textarea, [role]");
        if (!event.currentTarget.contains(target) || (control && event.currentTarget.contains(control))) return;
        event.preventDefault();
        field.current?.focus();
      }}
      className={cn(
        "relative flex w-full cursor-text flex-col rounded-[calc(var(--radius)*1.75)] border border-transparent bg-card shadow-(--shadow-box) text-card-foreground transition-[border-color,box-shadow] hover:shadow-(--shadow-popup)",
        // A recording bar covers the box, so what is under it must not get focus.
        "has-data-[slot=voice-bar]:*:invisible",
        "has-[textarea:focus-visible]:border-foreground/55 has-[textarea:focus-visible]:shadow-(--shadow-popup)",
        className,
      )}
      {...dropProps}
      {...props}
    >
      {files.length > 0 && (
        <ul aria-label="Files" className="flex max-h-40 flex-wrap gap-2 overflow-y-auto p-4 pb-0">
          {files.map(({ id, file, preview }, index) => (
            <li key={id} className="max-w-full transition-[opacity,scale] duration-200 starting:scale-90 starting:opacity-0 motion-reduce:transition-none">
              <FileChip file={{ name: file.name, size: file.size, preview }}>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={(event) => {
                    const buttons = [...event.currentTarget.closest("ul")!.querySelectorAll("button")];
                    (buttons[index + 1] ?? buttons[index - 1] ?? field.current)?.focus();
                    remove(id);
                  }}
                  className={cn(
                    "absolute grid size-6 cursor-pointer place-items-center rounded-full outline-ring transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none",
                    preview ? "end-1 top-1 bg-primary text-primary-foreground" : "end-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  <Icon path="M17 7 7 17M7 7l10 10" className="size-3.5" />
                </button>
              </FileChip>
            </li>
          ))}
        </ul>
      )}

      <Autocomplete.Root
        items={search?.options ?? []}
        itemToStringValue={(option: PromptOption) => option.name}
        mode="none"
        autoHighlight="always"
        open={isOpen}
        onOpenChange={(open) => !open && setDismissed(search?.start)}
        onItemHighlighted={(option) => {
          highlighted.current = option;
        }}
        value={text}
        onValueChange={(next, { reason }) => {
          if (reason === "item-press") return;
          setText(next);
          setCaret(field.current?.selectionStart ?? next.length);
          setFailed(false);
          setDismissed(undefined);
        }}
      >
        <div className="grid max-h-56 overflow-y-auto text-base leading-6 [scrollbar-width:thin] *:col-start-1 *:row-start-1 *:px-4 *:pt-4 *:pb-1 *:wrap-break-word *:whitespace-pre-wrap sm:text-sm">
          {/* The same text behind the field. It gives the box its height, marks names and commands, and shows the list where to open. */}
          <div aria-hidden="true" className="pointer-events-none min-w-0 text-transparent select-none">
            {isOpen ? (
              <>
                {markNames(text.slice(0, search.start), commands, mentions)}
                <span ref={setMark}>{search.sign}</span>
                {markNames(text.slice(search.start + 1), [], mentions)}
              </>
            ) : (
              markNames(text || placeholder, commands, mentions)
            )}{" "}
          </div>
          <Autocomplete.Input
            ref={field as never}
            render={<textarea rows={1} />}
            aria-label={label}
            role={isOpen ? "combobox" : undefined}
            aria-expanded={isOpen || undefined}
            aria-haspopup={isOpen ? "listbox" : undefined}
            aria-autocomplete={isOpen ? "list" : undefined}
            autoComplete="on"
            dir="auto"
            placeholder={placeholder}
            onKeyDown={handleKeyDown as never}
            onSelect={(event) => setCaret(event.currentTarget.selectionStart ?? 0)}
            onPaste={(event) => {
              // A copied table cell comes with a picture of itself. The text is what people want.
              if (!fileRules || !event.clipboardData.files.length || event.clipboardData.types.includes("text/plain")) return;
              event.preventDefault();
              add(event.clipboardData.files);
            }}
            className="w-full min-w-0 resize-none overflow-hidden bg-transparent outline-none placeholder:text-muted-foreground"
          />
        </div>
        <Autocomplete.Portal>
          <Autocomplete.Positioner anchor={mark} side="top" align="start" sideOffset={18} collisionPadding={8} className="z-50 outline-hidden">
            <Autocomplete.Popup className="w-80 max-w-(--available-width) origin-(--transform-origin) rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.95] data-starting-style:opacity-0 motion-reduce:transition-none">
              <Autocomplete.List aria-label={search?.sign === "/" ? "Commands" : "Mentions"} className="max-h-[min(16rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-hidden">
                {(option: PromptOption) => (
                  <Autocomplete.Item
                    key={option.name}
                    value={option}
                    onClick={() => pick(option)}
                    className="flex cursor-pointer items-baseline gap-3 rounded-md px-2.5 py-2 pointer-coarse:py-3 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                  >
                    <span className="shrink-0 font-medium">
                      {search?.sign === "/" && "/"}
                      {option.name}
                    </span>
                    {option.description && <span className="min-w-0 truncate text-muted-foreground">{option.description}</span>}
                  </Autocomplete.Item>
                )}
              </Autocomplete.List>
            </Autocomplete.Popup>
          </Autocomplete.Positioner>
        </Autocomplete.Portal>
      </Autocomplete.Root>

      <p role="alert" className="px-4 pt-1 text-sm text-destructive empty:hidden">
        {failed ? "Not sent. Your message is back in the box." : problem}
      </p>

      <div className="flex items-center gap-1 px-4 pt-2.5 pb-3.5">
        {fileRules && <AddFiles accept={fileRules.accept} onAdd={add} />}
        <div className="flex min-w-0 flex-1 items-center gap-1">{children}</div>
        <Button
          // A press on stop must not send the text that is already waiting in the box.
          type={busy ? "button" : "submit"}
          size="icon"
          aria-label={busy ? "Stop" : "Send"}
          disabled={busy ? !onStop : !canSend}
          focusableWhenDisabled
          onClick={(event) => {
            if (!busy) return;
            event.preventDefault();
            onStop?.();
          }}
          className="size-8 rounded-full pointer-coarse:size-11"
        >
          <span className="grid *:col-start-1 *:row-start-1 *:transition-[opacity,scale] *:duration-200 motion-reduce:*:transition-none">
            <Icon path="M12 19V5m-6 6 6-6 6 6" className={cn("size-4.5", busy && "scale-50 opacity-0")} />
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cn("size-4.5", !busy && "scale-50 opacity-0")}>
              <rect x="6" y="6" width="12" height="12" rx="2.5" />
            </svg>
          </span>
        </Button>
      </div>

      {dragging && (
        <div className="pointer-events-none absolute inset-0 z-1 grid place-items-center rounded-[inherit] bg-[color-mix(in_oklab,var(--chosen)_40%,var(--card))] text-sm font-medium text-chosen-ink outline-2 -outline-offset-1 outline-primary outline-dashed">
          Drop files here
        </div>
      )}
    </form>
  );
}

export interface PromptToggleProps extends Omit<Toggle.Props, "className"> {
  className?: string;
}

/** Turns something on for the message, such as a search on the web. Put it in PromptInput, with an icon and one or two words. */
export function PromptToggle({ className, ...props }: PromptToggleProps) {
  return (
    <Toggle
      data-slot="prompt-toggle"
      className={cn(
        "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-transparent px-3 text-sm font-medium whitespace-nowrap text-muted-foreground select-none pointer-coarse:h-11",
        "outline-ring transition-colors not-data-disabled:not-data-pressed:hover:bg-accent not-data-pressed:hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-pressed:border-current/25 data-pressed:bg-chosen data-pressed:text-chosen-ink",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function AddFiles({ accept, onAdd }: { accept?: string; onAdd: (files: FileList) => void }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button variant="secondary" size="icon" aria-label="Add files" className="me-1 size-8 rounded-full pointer-coarse:size-11" onClick={() => input.current?.click()}>
        <Icon path="M12 5v14M5 12h14" className="size-4.5" />
      </Button>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        accept={accept}
        onChange={(event) => {
          if (event.target.files) onAdd(event.target.files);
          // So the same file can be added again after it was removed.
          event.target.value = "";
        }}
      />
    </>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={path} />
    </svg>
  );
}

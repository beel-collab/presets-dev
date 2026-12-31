"use client";

import { type ComponentProps, type DragEvent, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { CodeBlock } from "@/components/presets/code-block";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { change, getRange, normalize, setBlock, setRange, toggleList } from "@/components/presets/text-editor-blocks";
import * as commands from "@/components/presets/text-editor-commands";
import { createHistory } from "@/components/presets/text-editor-history";
import { TextEditorLink } from "@/components/presets/text-editor-link";
import { htmlToMarkdown, indentHtml, markdownToHtml } from "@/components/presets/text-editor-markdown";
import { type Action, TextEditorToolbar } from "@/components/presets/text-editor-toolbar";
import { useFormReset } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

type TextProps = Pick<ComponentProps<"div">, "aria-label" | "aria-labelledby" | "aria-describedby" | "aria-invalid">;

export interface TextEditorProps extends TextProps, Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange" | keyof TextProps> {
  /** The text to start with, as Markdown. To load another text later, change the key. */
  defaultValue?: string;
  /** Called with the text as Markdown on every change. An empty editor gives "". */
  onValueChange?: (markdown: string) => void;
  placeholder?: string;
  /** The form field name. The form gets the text as Markdown. */
  name?: string;
  disabled?: boolean;
  /** Shows a switch under the text, to see it as Markdown and as HTML, and to copy that. */
  views?: boolean;
}

const textStyles = cn(
  // Every space counts. Otherwise Safari drops some while people type.
  "max-h-112 min-h-36 overflow-y-auto px-4 pt-3 pb-4 text-base leading-relaxed wrap-anywhere whitespace-pre-wrap outline-none sm:text-sm",
  "[&>*+*]:mt-3 [&_h2]:text-xl [&_h2]:leading-snug [&_h2]:font-semibold [&_h3]:text-base [&_h3]:leading-snug [&_h3]:font-semibold [&>*+h2]:mt-5 [&>*+h3]:mt-5",
  "[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:ps-6 [&_ol]:ps-6 [&_li]:ps-1 [&_li+li]:mt-1 [&_li>ol]:mt-1 [&_li>ul]:mt-1 [&_li>ul]:list-[circle] [&_li]:marker:text-muted-foreground",
  // Browsers write their own margin on a new quote.
  "[&_blockquote]:border-s-2! [&_blockquote]:border-input! [&_blockquote]:ps-4! [&_blockquote]:text-muted-foreground [&_blockquote]:ms-0! [&_blockquote]:me-0! [&_blockquote]:mb-0! [&_blockquote>*+*]:mt-3 [&>*+blockquote]:mt-5 [&>blockquote+*]:mt-5",
  "[&_a]:text-chosen-ink [&_a]:underline [&_a]:decoration-current/35 [&_a]:underline-offset-4 [&_:is(b,strong)]:font-semibold",
  "[&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.875em] [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:px-3 [&_pre]:py-2.5 [&_pre]:font-mono [&_pre]:text-sm sm:[&_pre]:text-xs",
);

/** The letters that work with Command or Control. The numbers use the place of the key, because Shift changes the sign. */
function findShortcut(event: KeyboardEvent): Action | undefined {
  const key = event.key.toLowerCase();
  if (event.altKey) return { Digit0: { block: "p" }, Digit1: { block: "h2" }, Digit2: { block: "h3" } }[event.code] as Action | undefined;
  if (event.shiftKey) return ({ KeyX: { mark: "strikeThrough" }, Digit7: { list: "ol" }, Digit8: { list: "ul" } } as Record<string, Action>)[event.code];
  return ({ b: { mark: "bold" }, i: { mark: "italic" }, e: "code", k: "link" } as Record<string, Action>)[key];
}

const isMac = () => /mac|iphone|ipad/i.test(navigator.platform);

export function TextEditor({
  defaultValue = "",
  onValueChange,
  placeholder,
  name,
  disabled,
  views = false,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...props
}: TextEditorProps) {
  const id = useId();
  const editor = useFormReset<HTMLDivElement>(undefined, () => {
    const root = editor.current;
    if (!root) return;
    root.innerHTML = markdownToHtml(defaultValue) || "<p><br></p>";
    history.current?.save();
    setValue(defaultValue);
    setIsEmpty(!defaultValue.trim());
    showFormat(root);
  });
  /** The last place of the cursor. It is still known after the focus went to the toolbar. */
  const place = useRef<Range>(null);
  const history = useRef<ReturnType<typeof createHistory>>(null);
  const isOwnDrag = useRef(false);
  // The browser owns the text after the first render. React must see the same object, or it would write the old text again.
  const [html] = useState(() => ({ __html: markdownToHtml(defaultValue) || "<p><br></p>" }));
  const [value, setValue] = useState(defaultValue);
  const [isEmpty, setIsEmpty] = useState(!defaultValue.trim());
  const [format, setFormat] = useState(commands.noFormat);
  const [linkRange, setLinkRange] = useState<Range>();
  const [view, setView] = useState<"text" | "markdown" | "html">("text");
  const isText = !views || view === "text";

  function showFormat(root: HTMLElement) {
    const next = commands.readFormat(root);
    setFormat((last) => (JSON.stringify(last) === JSON.stringify(next) ? last : next));
  }

  function changed(root: HTMLElement, isTyping = false) {
    change(root, () => normalize(root));
    history.current?.save(isTyping);
    show(root);
  }

  function show(root: HTMLElement) {
    setIsEmpty(commands.isEmpty(root));
    showFormat(root);
    const markdown = htmlToMarkdown(root);
    setValue(markdown);
    onValueChange?.(markdown);
  }

  /** Gives the text the focus and the selection it had. */
  function goBack(root: HTMLElement) {
    const range = getRange(root) ?? place.current;
    root.focus();
    if (range && root.contains(range.startContainer)) setRange(range);
    else commands.goToEnd(root);
  }

  function act(action: Action) {
    const root = editor.current;
    if (!root || disabled) return;
    goBack(root);
    if (action === "link") {
      if (format.block === "pre") return;
      setLinkRange(getRange(root)?.cloneRange());
      return;
    }
    if (action === "code") commands.toggleCode(root);
    else if ("block" in action) change(root, () => setBlock(root, action.block));
    else if ("list" in action) change(root, () => toggleList(root, action.list));
    else commands.toggleMark(root, action.mark);
    changed(root);
  }

  function finishLink(address?: string | null) {
    const root = editor.current;
    const range = linkRange;
    setLinkRange(undefined);
    if (!root || !range) return;
    root.focus();
    setRange(range);
    if (address === undefined) return;
    if (address) commands.setLink(root, address);
    else commands.removeLink(root);
    changed(root);
  }

  function step(root: HTMLElement, isBack: boolean) {
    if (isBack ? history.current?.undo() : history.current?.redo()) show(root);
  }

  function pressKey(event: KeyboardEvent<HTMLDivElement>) {
    const root = event.currentTarget;
    // Enter and the arrows choose a word while people write in Japanese or Chinese.
    if (event.nativeEvent.isComposing) return;
    const isCommand = isMac() ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
    if (isCommand) {
      const key = event.key.toLowerCase();
      if (key === "z" || (key === "y" && !isMac())) {
        event.preventDefault();
        return step(root, key === "z" && !event.shiftKey);
      }
      const action = findShortcut(event);
      if (!action) return;
      event.preventDefault();
      return act(action);
    }
    let isDone = false;
    if (event.key === "Enter") isDone = event.shiftKey ? commands.lineBreak(root) : commands.enter(root);
    else if (event.key === "Backspace") isDone = commands.deleteAll(root) || commands.backspace(root);
    else if (event.key === "Delete") isDone = commands.deleteAll(root);
    else if (event.key === "Tab") isDone = commands.moveItems(root, event.shiftKey);
    else if (event.key === "ArrowRight" && !event.shiftKey && !event.altKey) isDone = commands.leaveCode(root);
    if (!isDone) return;
    event.preventDefault();
    changed(root);
  }

  // These come from the browser and not from React.
  useEffect(() => {
    const root = editor.current;
    if (!root) return;
    commands.prepare();
    history.current = createHistory(root);
    function select() {
      const range = root && getRange(root);
      if (!range) return;
      place.current = range.cloneRange();
      history.current?.move();
      showFormat(root);
    }
    function beforeInput(event: InputEvent) {
      // Phones have a menu with underline, and it cannot be saved.
      if (/^format(Underline|Superscript|Subscript|Font|Back|Justify)/.test(event.inputType)) event.preventDefault();
      // Undo from the menu of the browser or with a shake of the phone.
      if (!/^history/.test(event.inputType)) return;
      event.preventDefault();
      if (root && (event.inputType === "historyUndo" ? history.current?.undo() : history.current?.redo())) root.dispatchEvent(new InputEvent("input", { bubbles: true }));
    }
    document.addEventListener("selectionchange", select);
    root.addEventListener("beforeinput", beforeInput);
    return () => {
      document.removeEventListener("selectionchange", select);
      root.removeEventListener("beforeinput", beforeInput);
    };
  }, [editor]);

  function drop(event: DragEvent<HTMLDivElement>) {
    // Text moved inside the editor is moved by the browser.
    if (isOwnDrag.current) return;
    event.preventDefault();
    const root = event.currentTarget;
    const { clientX: x, clientY: y } = event;
    const spot = document.caretPositionFromPoint?.(x, y);
    const range = spot ? document.createRange() : document.caretRangeFromPoint?.(x, y);
    if (spot) range?.setStart(spot.offsetNode, spot.offset);
    root.focus();
    if (range && root.contains(range.startContainer)) setRange(range);
    commands.insertCopied(root, event.dataTransfer);
    changed(root);
  }

  return (
    <div
      data-slot="text-editor"
      className={cn(
        "@container w-full min-w-0 rounded-xl border border-input bg-card outline-ring has-[[role=textbox]:focus-visible]:outline-2 has-[[role=textbox]:focus-visible]:-outline-offset-1",
        "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:outline-destructive",
        className,
      )}
      {...props}
    >
      {isText && <TextEditorToolbar format={format} disabled={disabled} controls={id} onAction={act} finalFocus={() => editor.current} />}
      {!isText && (
        <div className="max-h-123 overflow-y-auto rounded-t-xl">
          <CodeBlock
            title={view === "html" ? "HTML" : "Markdown"}
            code={view === "html" ? indentHtml(markdownToHtml(value)) : value}
            lang={view === "html" ? "html" : undefined}
            wrap
            maxLines={Infinity}
            className="min-h-47 rounded-none border-0 shadow-none"
          />
        </div>
      )}
      {/* The text stays in the page, with its cursor and its undo steps. */}
      <div className="relative" hidden={!isText}>
        <div
          ref={editor}
          id={id}
          role="textbox"
          aria-multiline="true"
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          aria-invalid={invalid}
          aria-disabled={disabled}
          aria-placeholder={placeholder}
          contentEditable={!disabled}
          tabIndex={disabled ? -1 : 0}
          dir="auto"
          className={cn(textStyles, disabled && "opacity-50")}
          dangerouslySetInnerHTML={html}
          onKeyDown={pressKey}
          onInput={(event) => {
            if (commands.isRunning()) return;
            const root = event.currentTarget;
            const { inputType, data, isComposing } = event.nativeEvent as InputEvent;
            if (inputType === "insertText" && !isComposing) {
              // Undo takes back only the change, and leaves the signs people typed.
              if (data === " " || data === "`") history.current?.save(true);
              if (data === " " && commands.readSigns(root)) return changed(root);
              if (data === "`" && commands.readBackticks(root)) return changed(root);
            }
            changed(root, /^(insert(Text|Composition)|delete)/.test(inputType));
          }}
          onPaste={(event) => {
            event.preventDefault();
            commands.insertCopied(event.currentTarget, event.clipboardData);
            changed(event.currentTarget);
          }}
          onDragStart={() => {
            isOwnDrag.current = true;
          }}
          onDragEnd={() => {
            isOwnDrag.current = false;
          }}
          onDrop={drop}
          onClick={(event) => {
            const link = (event.target as Element).closest("a");
            if (!link || !(event.metaKey || event.ctrlKey)) return;
            event.preventDefault();
            window.open(link.href, "_blank", "noopener");
          }}
        />
        {placeholder && isEmpty && format.block === "p" && !format.list && (
          <p aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-3 truncate text-base leading-relaxed text-muted-foreground sm:text-sm">
            {placeholder}
          </p>
        )}
      </div>
      {views && (
        <div className="border-t p-1.5">
          <SegmentedControl
            aria-label="Show as"
            value={view}
            onValueChange={setView}
            options={[
              { value: "text", label: "Text" },
              { value: "markdown", label: "Markdown" },
              { value: "html", label: "HTML" },
            ]}
            className="h-8 text-xs"
          />
        </div>
      )}
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
      <TextEditorLink range={linkRange} link={format.link} onDone={finishLink} editor={editor} />
    </div>
  );
}

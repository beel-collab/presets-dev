"use client";

import { type FormEvent, Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLink, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Input } from "@/components/presets/input";
import { type KnowledgeSource, type ReadOptions, shortAddress, type SourceKind } from "@/components/presets/knowledge-base-parts";
import { Textarea } from "@/components/presets/textarea";
import { formatSize } from "@/components/presets/upload-queue";
import { cn } from "@/lib/utils";

/** A source with what only this page knows about it. */
export interface KnowledgeItem extends KnowledgeSource {
  isNew?: boolean;
  isRemoved?: boolean;
  /** From 0 to 1. Missing while it waits for its turn. */
  progress?: number;
  /** How it was before it is read again. */
  before?: KnowledgeItem;
}

const kinds: Record<SourceKind, { look: string; path: string }> = {
  file: { look: "bg-blue-soft text-blue-ink", path: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4" },
  page: { look: "bg-purple-soft text-purple-ink", path: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3.5 9.5h17M3.5 14.5h17M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18" },
  note: { look: "bg-yellow-soft text-yellow-ink", path: "M5 4h14v10l-5 6H5zM19 14h-5v6M8.5 8.5h7M8.5 12h4" },
};

export function KindIcon({ kind, className }: { kind: SourceKind; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid size-10 shrink-0 place-items-center rounded-lg [&_svg]:size-5", kinds[kind].look, className)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d={kinds[kind].path} />
      </svg>
    </span>
  );
}

/** The number of a passage in the test. The same number stands at its source. */
export function PassageNumber({ number }: { number: number }) {
  return (
    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-chosen px-1.5 text-xs leading-none font-medium text-chosen-ink tabular-nums transition-[scale,opacity] duration-200 motion-reduce:transition-none starting:scale-50 starting:opacity-0">
      {number}
    </span>
  );
}

/** A long address breaks before a slash, so the name of the page stays whole. */
function PageAddress({ url }: { url: string }) {
  return shortAddress(url)
    .split(/(?=\/)/)
    .map((part, index) => (
      <Fragment key={index}>
        <wbr />
        {part}
      </Fragment>
    ));
}

function describe({ kind, name, url = "", size, readAt }: KnowledgeItem, locale: string) {
  const type = kind === "page" ? <PageAddress url={url} /> : kind === "note" ? "Note" : [name.split(".").at(-1)?.toUpperCase(), size && formatSize(size, locale)].filter(Boolean).join(", ");
  const day = readAt ? new Date(readAt).toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" }) : "Just now";
  return { type, day };
}

export interface KnowledgeRowProps {
  item: KnowledgeItem;
  /** The numbers of its passages in the test. */
  numbers: number[];
  /** People point at one of its passages. */
  isPointed: boolean;
  locale: string;
  accept: string;
  onRead: (options?: Pick<ReadOptions, "password">) => void;
  onReplace: (file: File) => void;
  onEdit: (text: string) => void;
  onRemove: () => void;
  onUndo: () => void;
  onCancel: () => void;
}

export function KnowledgeRow({ item, numbers, isPointed, locale, accept, onRead, onReplace, onEdit, onRemove, onUndo, onCancel }: KnowledgeRowProps) {
  const [open, setOpen] = useState<"password" | "edit">();
  const row = useRef<HTMLLIElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  /** The focus goes somewhere else than back to the menu button. */
  const movesFocus = useRef(false);
  const cancelHadFocus = useRef(false);
  const { id, kind, name, url, state, problem, needs, passages, progress, isRemoved } = item;
  const { type, day } = describe(item, locale);
  const needsHelp = state === "failed" || state === "outdated";
  const percent = progress === undefined ? undefined : Math.floor(progress * 100);

  const focusMenu = () => row.current?.querySelector<HTMLElement>("[data-menu]")?.focus();

  // Reading is over, and the button to cancel is gone. The menu in its place takes the focus.
  useLayoutEffect(() => {
    if (cancelHadFocus.current) focusMenu();
    cancelHadFocus.current = false;
  }, [state]);

  function readAgain() {
    flushSync(() => onRead());
    focusMenu();
  }

  function show(form: "password" | "edit") {
    movesFocus.current = true;
    flushSync(() => setOpen(form));
    // On a phone the keyboard would jump over what people want to read first.
    if (!matchMedia("(pointer: coarse)").matches) row.current?.querySelector<HTMLElement>("form textarea, form input")?.focus();
  }

  function close() {
    flushSync(() => setOpen(undefined));
    focusMenu();
  }

  if (isRemoved)
    return (
      <li className="relative flex min-h-12 items-center gap-3 border-b py-2 last:border-0 text-muted-foreground motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0">
        <p className="min-w-0 flex-1 wrap-anywhere">{name} is removed. The assistant does not use it any more.</p>
        <UndoButton name={name} onUndo={onUndo} />
      </li>
    );

  return (
    <li
      ref={row}
      data-source={id}
      tabIndex={-1}
      className={cn(
        "group/row relative -mx-3 rounded-lg px-3 outline-ring transition-[background-color,opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none",
        item.isNew && "starting:-translate-y-2 starting:opacity-0",
        isPointed && "bg-chosen/50",
      )}
    >
      <div className={cn("grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3.5 gap-y-2.5 py-3.5", !needsHelp && "@xl:flex")}>
        <KindIcon kind={kind} className="self-start" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p title={name} className="line-clamp-2 min-w-0 leading-5 font-semibold wrap-anywhere">
              {name}
            </p>
            {numbers.length > 0 && (
              <span title={`Used in test ${numbers.length > 1 ? "results" : "result"} ${numbers.join(", ")}`} className="flex items-center gap-1">
                <span className="sr-only">Used in test {numbers.length > 1 ? "results" : "result"}</span>
                {numbers.map((number) => (
                  <PassageNumber key={number} number={number} />
                ))}
              </span>
            )}
            {state === "failed" && <Badge variant="destructive">Not read</Badge>}
            {state === "outdated" && <Badge variant="yellow">Out of date</Badge>}
          </div>
          <p className={cn("leading-5 text-muted-foreground tabular-nums", problem ? "text-pretty wrap-anywhere" : kind === "page" ? "line-clamp-2 wrap-anywhere @xl:block @xl:whitespace-nowrap @xl:text-ellipsis" : "truncate")}>
            {state === "reading" ? (percent === undefined ? "Waits for its turn" : `Reading, ${percent}%`) : (problem ?? type)}
            {!problem && state === "ready" && <span className="@xl:hidden">, {passages} {passages === 1 ? "passage" : "passages"}</span>}
          </p>
        </div>
        {state === "ready" && (
          <p className="w-20 shrink-0 self-start text-muted-foreground tabular-nums @max-xl:hidden">
            <span className="block text-foreground">
              {passages} {passages === 1 ? "passage" : "passages"}
            </span>
            <span className="block">{day}</span>
          </p>
        )}
        {needsHelp && open !== "password" && (
          <Button size="sm" variant="secondary" className="col-start-2 row-start-2 justify-self-start pointer-coarse:h-11" aria-label={`${needs ? "Enter the password" : "Read again"}: ${name}`} onClick={() => (needs ? show("password") : readAgain())}>
            {needs ? "Enter the password" : "Read again"}
          </Button>
        )}
        {state === "reading" ? (
          <CancelButton name={name} onCancel={onCancel} onGone={(hadFocus) => (cancelHadFocus.current = hadFocus)} />
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" data-menu="" className="-mr-2 text-muted-foreground pointer-coarse:size-11" aria-label={`Actions for ${name}`} />}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="5" cy="12" r="1.75" />
                <circle cx="12" cy="12" r="1.75" />
                <circle cx="19" cy="12" r="1.75" />
              </svg>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" finalFocus={() => !movesFocus.current}>
              {kind === "page" && /^https?:\/\//i.test(url ?? "") && (
                <DropdownMenuLink href={url} target="_blank" rel="noreferrer">
                  Open the page
                </DropdownMenuLink>
              )}
              {kind === "page" && <DropdownMenuItem onClick={() => onRead()}>Read again</DropdownMenuItem>}
              {kind === "file" && <DropdownMenuItem onClick={() => picker.current?.click()}>Use a newer file</DropdownMenuItem>}
              {kind === "note" && <DropdownMenuItem onClick={() => show("edit")}>Edit the note</DropdownMenuItem>}
              <DropdownMenuItem
                variant="destructive"
                onClick={() => {
                  movesFocus.current = true;
                  onRemove();
                }}
              >
                Remove
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      {state === "reading" && (
        <span role="progressbar" aria-label={`Reading ${name}`} aria-valuenow={percent ?? 0} aria-valuemin={0} aria-valuemax={100} className="absolute inset-x-3 -bottom-px z-10 h-0.5 overflow-hidden rounded-full bg-secondary">
          <span className="block h-full origin-left bg-primary transition-transform duration-300 ease-out motion-reduce:transition-none" style={{ transform: `scaleX(${progress ?? 0})` }} />
        </span>
      )}
      {open && state !== "reading" && (
        <RowForm
          isNote={open === "edit"}
          item={item}
          onCancel={close}
          onSave={(value) => {
            const isNote = open === "edit";
            // Saving turns the menu into the button to cancel, which has the same mark.
            flushSync(() => {
              setOpen(undefined);
              if (isNote) onEdit(value);
              else onRead({ password: value });
            });
            focusMenu();
          }}
        />
      )}
      <span aria-hidden="true" className="absolute inset-x-3 -bottom-px h-px bg-border group-last/row:hidden" />
      <input
        ref={picker}
        type="file"
        hidden
        accept={accept}
        onChange={(event) => {
          const [file] = event.target.files ?? [];
          if (file) onReplace(file);
          event.target.value = "";
        }}
      />
    </li>
  );
}

function CancelButton({ name, onCancel, onGone }: { name: string; onCancel: () => void; onGone: (hadFocus: boolean) => void }) {
  const button = useRef<HTMLButtonElement>(null);
  const gone = useRef(onGone);
  useLayoutEffect(() => {
    const element = button.current;
    const tell = gone.current;
    return () => tell(document.activeElement === element);
  }, []);
  return (
    <Button ref={button} variant="ghost" size="sm" data-menu="" className="pointer-coarse:h-11" aria-label={`Cancel: ${name}`} onClick={onCancel}>
      Cancel
    </Button>
  );
}

function UndoButton({ name, onUndo }: { name: string; onUndo: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  // The button that was pressed is gone, so this one takes the focus.
  useEffect(() => button.current?.focus(), []);
  return (
    <Button ref={button} variant="secondary" size="sm" className="pointer-coarse:h-11" aria-label={`Undo, bring back ${name}`} onClick={onUndo}>
      Undo
    </Button>
  );
}

/** Asks for the password of a file, or changes a note, in the row itself. */
function RowForm({ isNote, item, onSave, onCancel }: { isNote: boolean; item: KnowledgeItem; onSave: (value: string) => void; onCancel: () => void }) {
  const [value, setValue] = useState(isNote ? (item.text ?? "") : "");

  function save(event: FormEvent) {
    event.preventDefault();
    if (value.trim()) onSave(value);
  }

  return (
    <form
      onSubmit={save}
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel();
        if (isNote && event.key === "Enter" && (event.ctrlKey || event.metaKey)) save(event);
      }}
      className={cn("flex flex-wrap items-center gap-2 pb-4 @md:pl-13.5 motion-safe:transition-opacity motion-safe:duration-200 motion-safe:starting:opacity-0", isNote && "flex-col items-stretch")}
    >
      {isNote ? (
        <Textarea aria-label={`Note: ${item.name}`} value={value} onChange={(event) => setValue(event.target.value)} />
      ) : (
        <Input type="password" autoComplete="off" aria-label={`Password for ${item.name}`} placeholder="Password" value={value} onValueChange={setValue} className="min-w-40 flex-1 pointer-coarse:h-11" />
      )}
      <div className="flex gap-2">
        <Button type="submit" className="pointer-coarse:h-11" disabled={!value.trim()} focusableWhenDisabled>
          {isNote ? "Save" : "Unlock and read"}
        </Button>
        <Button variant="ghost" className="pointer-coarse:h-11" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

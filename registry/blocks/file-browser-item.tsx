"use client";

import { memo, type ReactNode, useRef, useState } from "react";
import { FilePicture, kindOf } from "@/components/presets/file-browser-picture";
import { type BrowserFile, count, type Sending, splitName } from "@/components/presets/file-browser-state";
import { formatSize } from "@/components/presets/upload-queue";
import { cn } from "@/lib/utils";

export type FileView = "list" | "tiles";

/** The columns of the list. A small place has only the name, with the rest in a second line. */
export const columns = "grid grid-cols-[minmax(0,1fr)] items-center @xl:grid-cols-[minmax(0,1fr)_7.5rem_5.5rem]";

export function writeDay(day: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(day));
}

/** A long name on a tile is cut after a whole word, so its kind stays in sight: "Opening speech…docx". */
const shorten = (stem: string, end: string) => (stem.length + end.length > 30 ? `${stem.slice(0, 26).replace(/[\s,.-]+\S*$/, "")}…${end.slice(1)}` : stem + end);

export interface FileItemProps {
  file: BrowserFile;
  view: FileView;
  /** How many things are in the folder. */
  inside: number;
  isChosen: boolean;
  isTabStop: boolean;
  /** Something is held over this folder. */
  isOver: boolean;
  /** It is in the hand. */
  isLifted: boolean;
  sending?: Sending;
  /** Shows a field for a new name. */
  rename?: { wrong: (name: string) => string | undefined; onDone: (name: string | undefined, byKey: boolean) => void };
  locale: string;
}

/** One file or folder, as a row or as a tile. The grid around it listens to the mouse and the keys. */
export const FileItem = memo(function FileItem({ file, view, inside, isChosen, isTabStop, isOver, isLifted, sending, rename, locale }: FileItemProps) {
  const { id, name, isFolder, size = 0 } = file;
  const isList = view === "list";
  const [stem, end] = splitName(file);
  const amount = isFolder ? (inside ? count(inside, "item") : "Empty") : formatSize(size, locale);
  const day = writeDay(file.changed, locale);
  const percent = sending && Math.round(sending.part * 100);

  const line = sending ? (
    sending.failed ? (
      <span className="text-destructive">Not added</span>
    ) : (
      <span className="tabular-nums">Adding, {percent}%</span>
    )
  ) : undefined;

  const check = (
    <span
      data-check=""
      aria-hidden="true"
      className={cn(
        "grid cursor-pointer place-items-center transition-opacity duration-100 motion-reduce:transition-none",
        isList ? "size-9 shrink-0 pointer-coarse:size-11" : "absolute top-0 left-0 size-9 pointer-coarse:-top-0.5 pointer-coarse:-left-0.5 pointer-coarse:size-11",
        isOver && "invisible",
        !isChosen && "opacity-0 group-hover/item:opacity-100 group-focus-visible/item:opacity-100 pointer-coarse:opacity-100",
      )}
    >
      <span className={cn("grid size-5 place-items-center rounded-full border transition-colors", isChosen ? "border-primary bg-primary text-background" : "border-input bg-background")}>
        <svg viewBox="0 0 24 24" className={cn("size-3.5", !isChosen && "invisible")} fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 7 10 17l-5-5" />
        </svg>
      </span>
    </span>
  );
  const picture = <FilePicture file={file} inside={inside} isOpen={isOver} small={isList} className={cn(isList ? "h-8 w-9 shrink-0" : "mx-auto h-20 w-24 pointer-coarse:h-16 pointer-coarse:w-19", sending && "opacity-50")} />;
  const words = rename ? <NameField file={file} isCentered={!isList} {...rename} /> : null;
  const bar = sending && !sending.failed && (
    <span role="progressbar" aria-label={`Adding ${name}`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="absolute inset-x-3 bottom-0.5 h-1 overflow-hidden rounded-full bg-secondary">
      <span className="block size-full origin-left bg-primary transition-[scale] duration-150 motion-reduce:transition-none" style={{ scale: `${sending.part} 1` }} />
    </span>
  );

  let cells: ReactNode;
  if (isList) {
    cells = (
      <>
        <div role="gridcell" className="flex min-w-0 items-center gap-1 pr-2">
          {check}
          {picture}
          <div className="ml-2.5 min-w-0 flex-1">
            {words ?? (
              <>
                <span className="flex min-w-0 leading-5" title={name}>
                  <span className="truncate">{stem}</span>
                  <span className="shrink-0">{end}</span>
                </span>
                <span className={cn("block truncate text-xs text-muted-foreground tabular-nums", !line && "@xl:hidden")}>{line ?? `${day}, ${amount}`}</span>
              </>
            )}
          </div>
        </div>
        <div role="gridcell" className="hidden text-muted-foreground tabular-nums @xl:block">
          {day}
        </div>
        <div role="gridcell" className="hidden pr-4 text-right text-muted-foreground tabular-nums @xl:block">
          {amount}
        </div>
      </>
    );
  } else {
    cells = (
      <div role="gridcell" className="px-2 pt-4 pb-3 text-center pointer-coarse:pt-4">
        {check}
        {picture}
        {words ?? (
          <span className="mt-2.5 line-clamp-2 leading-5 wrap-anywhere" title={name}>
            {shorten(stem, end)}
          </span>
        )}
        {!rename && <span className="mt-0.5 block text-xs text-muted-foreground tabular-nums">{line ?? amount}</span>}
      </div>
    );
  }

  return (
    <div
      role="row"
      data-id={id}
      data-drop={isFolder ? id : undefined}
      tabIndex={isTabStop ? 0 : -1}
      aria-selected={isChosen}
      aria-label={rename ? undefined : `${name}, ${kindOf(file)}, ${sending ? (sending.failed ? "not added" : `adding, ${percent}%`) : `${amount}, ${day}`}`}
      className={cn(
        "group/item relative cursor-default rounded-md outline-ring transition-[background-color,opacity] duration-100 select-none hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none [-webkit-touch-callout:none]",
        isList && cn(columns, "min-h-12 text-sm pointer-coarse:min-h-14"),
        !isList && "rounded-lg text-sm",
        // On touch screens the round box always shows, so the tile it belongs to does too.
        !isList && !isChosen && !isOver && "pointer-coarse:bg-muted/60",
        isChosen && "bg-blue-soft/45 hover:bg-blue-soft/65",
        isOver && "bg-blue-soft hover:bg-blue-soft",
        isLifted && "opacity-40",
      )}
    >
      {cells}
      {bar}
    </div>
  );
});

function NameField({ file, isCentered, wrong, onDone }: { file: BrowserFile; isCentered: boolean } & NonNullable<FileItemProps["rename"]>) {
  const [name, setName] = useState(file.name);
  const [problem, setProblem] = useState<string>();
  const isDone = useRef(false);

  function finish(next: string | undefined, byKey: boolean) {
    // The field also loses the focus when it goes away.
    if (isDone.current) return;
    const text = next === undefined ? undefined : wrong(next);
    if (text && byKey) return setProblem(text);
    isDone.current = true;
    onDone(text ? undefined : next, byKey);
  }

  return (
    <div className={cn(!isCentered && "py-1.5")}>
      <input
        autoFocus
        value={name}
        aria-label={`New name for ${file.name}`}
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? `${file.id}-problem` : undefined}
        spellCheck={false}
        autoComplete="off"
        enterKeyHint="done"
        onChange={(event) => {
          setName(event.target.value);
          setProblem(undefined);
        }}
        // People rarely change the end of a name, such as .pdf, so it is not selected.
        onFocus={({ target }) => target.setSelectionRange(0, splitName(file)[0].length)}
        onBlur={() => finish(name, false)}
        onKeyDown={(event) => {
          event.stopPropagation();
          if (event.nativeEvent.isComposing || (event.key !== "Enter" && event.key !== "Escape")) return;
          event.preventDefault();
          finish(event.key === "Enter" ? name : undefined, true);
        }}
        className={cn(
          "h-8 w-full min-w-0 rounded-sm border border-input bg-background px-1.5 text-base outline-ring select-text focus-visible:outline-2 focus-visible:-outline-offset-1 aria-invalid:border-destructive aria-invalid:outline-destructive sm:text-sm",
          isCentered ? "mt-2 text-center" : "-ml-2",
        )}
      />
      {problem && (
        <p id={`${file.id}-problem`} role="alert" className="mt-1 text-xs text-destructive">
          {problem}
        </p>
      )}
    </div>
  );
}

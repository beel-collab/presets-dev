"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { type ComponentProps, type RefObject, useEffect, useId, useLayoutEffect, useRef, useState, useEffectEvent, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/presets/button";
import { useFileDrop } from "@/components/presets/file-drop";
import { Thumbnail } from "@/components/presets/thumbnail";
import { describeAccept, fitsAccept, formatSize, type Upload, type UploadItem, UploadQueue } from "@/components/presets/upload-queue";
import { useFormReset } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export type { Upload, UploadOptions } from "@/components/presets/upload-queue";

export interface FileUploadProps {
  /** Sends one file to your server. Called with the file, a signal to stop and a function for progress. */
  upload: Upload;
  /** The types people can choose, such as "image/*,.pdf". */
  accept?: string;
  /** The largest size of one file, in bytes. */
  maxSize?: number;
  /** With 1, a new file takes the place of the old one. */
  maxFiles?: number;
  /** Files that are already on your server. A File is sent right away, such as one people dropped on another page. */
  defaultFiles?: (File | { name: string; size: number; result: string; preview?: string })[];
  /** Called with what the uploads returned, when a file is done or removed. */
  onValueChange?: (results: string[]) => void;
  /** Files can be dropped and pasted anywhere on the page. Turn it off when a page has more than one. */
  wholePage?: boolean;
  /** The line under the text. It says the types and the size when left out. */
  hint?: string;
  /** The form field name. The form gets the results with spaces between them. */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  locale?: string;
  className?: string;
}

export function FileUpload({
  upload,
  accept,
  maxSize,
  maxFiles,
  defaultFiles = [],
  onValueChange,
  wholePage = true,
  hint,
  name,
  required,
  disabled = false,
  locale = "en-US",
  className,
}: FileUploadProps) {
  const first = () =>
    defaultFiles.map((file, index): UploadItem =>
      file instanceof File
        ? { id: `saved-${index}`, name: file.name, size: file.size, file, state: "waiting", progress: 0 }
        : { ...file, id: `saved-${index}`, state: "done", progress: 1 },
    );
  const [queue] = useState(() => new UploadQueue(first()));
  const root = useFormReset<HTMLDivElement>(undefined, () => queue.restart(first(), upload));
  const items = useSyncExternalStore(queue.subscribe, queue.getItems, queue.getItems);
  const start = useEffectEvent(() => queue.start(upload));
  useEffect(() => {
    start();
    return queue.stop;
  }, [queue]);

  const area = useRef<HTMLButtonElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const dropped = useRef<{ ids: string[]; x: number; y: number }>(undefined);
  const drag = useFileDrop(area, { wholePage, disabled, onFiles: add });
  // While people drag, only types such as "image/png" are known. A rule such as ".pdf" can only be checked after the drop.
  const refused = Boolean(drag?.count && !accept?.includes(".") && drag.types.every((type) => type && !fitsAccept(accept, type)));

  const results = items.flatMap(({ result }) => (result === undefined ? [] : [result])).join(" ");
  const lastResults = useRef(results);
  useEffect(() => {
    if (lastResults.current === results) return;
    lastResults.current = results;
    onValueChange?.(results ? results.split(" ") : []);
  }, [results, onValueChange]);

  function add(files: File[], point?: { x: number; y: number }) {
    const ids = queue.add(files, { accept, maxSize, maxFiles, locale }, upload);
    if (point) dropped.current = { ids, ...point };
  }

  // Dropped files fly from the pointer to their place in the list.
  useLayoutEffect(() => {
    const from = dropped.current;
    dropped.current = undefined;
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    from.ids.forEach((id, index) => {
      const row = list.current?.querySelector(`[data-id="${id}"]`);
      const box = row?.getBoundingClientRect();
      if (!box) return;
      const start = `translate(${from.x - box.left - 24}px, ${from.y - box.top - box.height / 2}px) scale(0.9)`;
      row?.animate(
        { transform: [start, "none"], opacity: [0.4, 1] },
        { duration: 400, delay: Math.min(index, 8) * 30, fill: "backwards", easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      );
    });
  }, [items]);

  async function remove(id: string) {
    const row = list.current?.querySelector<HTMLElement>(`[data-id="${id}"]`);
    // The button is about to go, so focus moves to the next file, or back to the drop area.
    const buttons = [...(list.current?.querySelectorAll<HTMLElement>("[data-remove]") ?? [])];
    const at = buttons.findIndex((button) => row?.contains(button));
    if (row?.contains(document.activeElement)) (buttons[at + 1] ?? buttons[at - 1] ?? area.current)?.focus();
    if (row && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      row.style.overflow = "hidden";
      await row
        .animate({ height: [`${row.offsetHeight}px`, "0px"], marginTop: [getComputedStyle(row).marginTop, "0px"], opacity: [1, 0] }, { duration: 180, easing: "ease-out" })
        .finished.catch(() => {});
    }
    queue.remove(id);
  }

  const single = maxFiles === 1;
  const limits = hint ?? [accept && describeAccept(accept, locale), maxSize && `up to ${formatSize(maxSize, locale)}`].filter(Boolean).join(", ");
  const text = refused
    ? "This type cannot be used"
    : drag
      ? drag.count > 1 && !single
        ? `Drop to add ${drag.count} files`
        : "Drop to add the file"
      : undefined;
  const busy = items.some(({ state }) => state === "waiting" || state === "uploading");
  // A file that was refused does not stop the form. One that did not arrive does.
  const problem = busy ? "Wait until the files are uploaded." : items.some(({ state, file }) => state === "error" && file) ? "Some files did not upload. Try again or remove them." : "";

  return (
    <div ref={root} data-slot="file-upload" className={cn("w-full min-w-0 text-sm", className)}>
      <BaseField.Control
        name={name}
        disabled={disabled}
        value={results}
        render={(props) => (
          <DropArea {...props} {...{ area, problem, required, text, limits, single }} state={refused ? "refused" : drag?.over ? "over" : drag ? "ready" : "idle"} onChoose={() => picker.current?.click()} />
        )}
      />
      <input
        ref={picker}
        type="file"
        hidden
        accept={accept}
        multiple={!single}
        onChange={(event) => {
          add([...(event.target.files ?? [])]);
          // So the same file can be chosen again after it was removed.
          event.target.value = "";
        }}
      />
      <ul ref={list} aria-label="Files" className="empty:hidden">
        {items.map((item) => (
          <FileRow key={item.id} item={item} locale={locale} disabled={disabled} onRemove={() => void remove(item.id)} onRetry={() => queue.retry(item.id, upload)} />
        ))}
      </ul>
      <p role="status" className="sr-only">
        {queue.message}
      </p>
      {drag && wholePage && <Dim area={area} />}
    </div>
  );
}

interface DropAreaProps extends ComponentProps<"input"> {
  area: RefObject<HTMLButtonElement | null>;
  state: "idle" | "ready" | "over" | "refused";
  text?: string;
  limits: string;
  single: boolean;
  problem: string;
  onChoose: () => void;
}

/** The button people see, and the input that gives the form its value. */
function DropArea({ area, state, text, limits, single, problem, onChoose, ref, id, name, value, required, disabled, onChange, onFocus, onBlur, ...props }: DropAreaProps) {
  const formInput = useRef<HTMLInputElement>(null);
  const textId = useId();
  useLayoutEffect(() => formInput.current?.setCustomValidity(problem), [problem]);

  return (
    <div className="relative">
      <input
        ref={(element) => {
          formInput.current = element;
          if (typeof ref === "function") return ref(element);
          if (ref) ref.current = element;
        }}
        name={name}
        value={value}
        onChange={onChange}
        required={required && !problem}
        disabled={disabled}
        onFocus={() => area.current?.focus()}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1/2 bottom-0 size-px opacity-0"
      />
      <button
        ref={area}
        type="button"
        id={id}
        disabled={disabled}
        aria-labelledby={cn(props["aria-labelledby"], textId)}
        aria-describedby={props["aria-describedby"]}
        onFocus={(event) => onFocus?.(event as never)}
        onBlur={(event) => onBlur?.({ ...event, currentTarget: formInput.current } as never)}
        onClick={onChoose}
        className={cn(
          "group flex w-full cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed bg-background px-4 py-5 text-center outline-ring transition-colors hover:bg-accent focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-50",
          props["aria-invalid"] ? "border-destructive" : "border-muted-foreground/60",
          state === "ready" && "border-primary bg-accent",
          state === "over" && "border-solid border-primary bg-chosen/40",
          state === "refused" && "border-destructive",
        )}
      >
        <span
          className={cn(
            "mb-2 grid size-10 place-items-center rounded-lg transition-colors [&_svg]:size-5 [&_svg]:overflow-visible",
            "[&_path:last-child]:transition-transform [&_path:last-child]:duration-200 [&_path:last-child]:ease-[cubic-bezier(0.16,1,0.3,1)] [&_path:last-child]:motion-reduce:transition-none",
            state === "refused" ? "bg-red-soft text-red-ink" : "bg-chosen text-chosen-ink",
            state !== "idle" && state !== "refused" && "[&_path:last-child]:-translate-y-0.5",
          )}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
            <path d="M12 15V4M8 8l4-4 4 4" />
          </svg>
        </span>
        <span id={textId} className="grid gap-1">
          <span>
          {text ?? (
            <>
              <span className="text-muted-foreground pointer-coarse:hidden">Drop {single ? "a file" : "files"} here, or </span>
              <span className="font-medium underline decoration-foreground/30 underline-offset-4 group-hover:decoration-current">
                <span className="pointer-coarse:hidden">choose</span>
                <span className="hidden pointer-coarse:inline">Choose</span> {single ? "a file" : "files"}
              </span>
            </>
          )}
          </span>
          {limits && <span className="text-xs leading-5 text-pretty text-muted-foreground">{limits}</span>}
        </span>
      </button>
    </div>
  );
}

interface FileRowProps {
  item: UploadItem;
  locale: string;
  disabled: boolean;
  onRemove: () => void;
  onRetry: () => void;
}

function FileRow({ item, locale, disabled, onRemove, onRetry }: FileRowProps) {
  const { id, name, size, preview, state, progress, error, file } = item;
  const dot = name.lastIndexOf(".");
  const [stem, ending] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
  const percent = new Intl.NumberFormat(locale, { style: "percent" }).format(Math.floor(progress * 100) / 100);
  const written = formatSize(size, locale);
  const working = state === "uploading" || state === "waiting";

  return (
    <li
      data-id={id}
      className="relative mt-2 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0"
    >
      <div className={cn("relative flex min-h-12 items-center gap-3 overflow-hidden rounded-lg border bg-card p-2 text-card-foreground", state === "error" && "border-destructive/50")}>
        {/* The row fills up while the file is sent. */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 origin-left bg-chosen/60 transition-[scale,opacity] duration-300 ease-out motion-reduce:transition-none rtl:origin-right",
            state !== "uploading" && "opacity-0",
          )}
          style={{ scale: `${progress} 1` }}
        />
        <Thumbnail name={name} src={preview} alt="" size="sm" />
        <div className="relative min-w-0 flex-1 leading-5">
          {/* The end of the name stays in sight, since it says what kind of file it is. */}
          <p className="flex font-medium" title={name}>
            <span className="truncate">{stem}</span>
            <span className="shrink-0">{ending}</span>
          </p>
          <p className={cn("text-xs text-muted-foreground tabular-nums", state === "error" && "text-destructive")}>
            {{ waiting: `${written}, waiting`, uploading: `${percent} of ${written}`, done: written, error }[state]}
          </p>
        </div>
        {state === "uploading" && (
          <span role="progressbar" aria-label={`Uploading ${name}`} aria-valuenow={Math.floor(progress * 100)} aria-valuemin={0} aria-valuemax={100} className="sr-only" />
        )}
        <div className="relative flex shrink-0 items-center gap-1">
          {state === "error" && file && (
            <Button
              variant="secondary"
              size="sm"
              onClick={(event) => {
                // This button is about to go, so focus moves to the one next to it.
                (event.currentTarget.nextElementSibling as HTMLElement).focus();
                onRetry();
              }}
              aria-label={`Try again: ${name}`}>
              Try again
            </Button>
          )}
          {state === "done" && (
            <svg viewBox="0 0 24 24" className="size-4 text-success" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Uploaded">
              <path
                d="M20 6 9 17l-5-5"
                pathLength={1}
                strokeDasharray="1 2"
                className="transition-[stroke-dashoffset] duration-300 ease-out [stroke-dashoffset:0] motion-reduce:transition-none starting:[stroke-dashoffset:1]"
              />
            </svg>
          )}
          <Button
            variant="ghost"
            size="icon"
            data-remove=""
            disabled={disabled}
            className="size-8 text-muted-foreground pointer-coarse:size-10"
            aria-label={`${working ? "Cancel" : "Remove"} ${name}`}
            onClick={onRemove}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </Button>
        </div>
      </div>
    </li>
  );
}

/** Dims the page around the drop area, so people see where the files go. */
function Dim({ area }: { area: RefObject<HTMLElement | null> }) {
  const dim = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    function cut() {
      const box = area.current?.getBoundingClientRect();
      if (!box || !dim.current) return;
      const [x, y, w, h, r] = [box.left, box.top, box.width, box.height, 16];
      const hole = `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 -${r} -${r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} -${r}Z`;
      dim.current.style.clipPath = `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0Z${hole}")`;
    }
    cut();
    window.addEventListener("scroll", cut, true);
    window.addEventListener("resize", cut);
    return () => {
      window.removeEventListener("scroll", cut, true);
      window.removeEventListener("resize", cut);
    };
  }, [area]);
  return createPortal(
    <div ref={dim} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 bg-background/75 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0" />,
    document.body,
  );
}

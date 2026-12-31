"use client";

import { type KeyboardEvent, useLayoutEffect, useRef } from "react";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/presets/dialog";
import { writeDay } from "@/components/presets/file-browser-item";
import { FilePicture, kindOf } from "@/components/presets/file-browser-picture";
import type { BrowserFile } from "@/components/presets/file-browser-state";
import { formatSize } from "@/components/presets/upload-queue";
import { cn } from "@/lib/utils";

export interface FilePreviewProps {
  /** The files people can go through. */
  files: BrowserFile[];
  id?: string;
  onIdChange: (id: string | undefined) => void;
  /** The small picture of a file. The big one grows out of it. */
  pictureOf: (id: string) => Element | null | undefined;
  /** Who gets the focus after closing. */
  finalFocus: () => HTMLElement | null;
  locale: string;
}

/** One file, large. The arrow keys go to the next one. */
export function FilePreview({ files, id, onIdChange, pictureOf, finalFocus, locale }: FilePreviewProps) {
  const at = files.findIndex((file) => file.id === id);
  const file = files[at];
  const go = (step: number) => files[at + step] && onIdChange(files[at + step].id);

  function press(event: KeyboardEvent) {
    // The up and down keys scroll a long page.
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    go(step);
  }

  return (
    <Dialog open={Boolean(file)} onOpenChange={(open) => !open && onIdChange(undefined)}>
      {file && (
        <DialogContent
          showCloseButton={false}
          finalFocus={finalFocus}
          onKeyDown={press}
          className="h-[min(44rem,calc(100dvh-2rem))] max-w-3xl gap-0 overflow-hidden p-0 text-sm"
        >
          <div className="flex items-center gap-3 border-b py-3 pr-3 pl-4">
            <div className="min-w-0 flex-1">
              <DialogTitle className="truncate text-base">{file.name}</DialogTitle>
              <DialogDescription className="truncate tabular-nums">
                {kindOf(file)}, {formatSize(file.size ?? 0, locale)}, {writeDay(file.changed, locale)}
              </DialogDescription>
            </div>
            {file.href && (
              <a href={file.href} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "secondary", size: "sm" })}>
                Open
              </a>
            )}
            <DialogClose render={<Button variant="ghost" size="icon" aria-label="Close" className="rounded-full text-muted-foreground pointer-coarse:size-11" />}>
              <Arrow path="M18 6 6 18M6 6l12 12" />
            </DialogClose>
          </div>
          <Page key={file.id} file={file} from={() => pictureOf(file.id)} />
          {files.length > 1 && (
            <div className="flex items-center justify-between border-t p-2.5">
              <Button variant="ghost" size="icon" aria-label="Previous file" disabled={at === 0} focusableWhenDisabled onClick={() => go(-1)} className="pointer-coarse:size-11">
                <Arrow path="m15 6-6 6 6 6" />
              </Button>
              <p role="status" className="text-muted-foreground tabular-nums">
                <span className="sr-only">{file.name}, </span>
                {at + 1} of {files.length}
              </p>
              <Button variant="ghost" size="icon" aria-label="Next file" disabled={at === files.length - 1} focusableWhenDisabled onClick={() => go(1)} className="pointer-coarse:size-11">
                <Arrow path="m9 6 6 6-6 6" />
              </Button>
            </div>
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}

function Page({ file, from }: { file: BrowserFile; from: () => Element | null | undefined }) {
  const page = useRef<HTMLDivElement>(null);
  const start = useRef(from);

  useLayoutEffect(() => {
    const small = start.current()?.getBoundingClientRect();
    const box = page.current?.getBoundingClientRect();
    if (!small || !box || !page.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const by = `${small.left + small.width / 2 - box.left - box.width / 2}px ${small.top + small.height / 2 - box.top - box.height / 2}px`;
    page.current.animate({ translate: [by, "0 0"], scale: [Math.min(small.width / box.width, small.height / box.height), 1], opacity: [0.3, 1] }, { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  }, []);

  const { content, picture } = file;
  const sheet = "m-auto w-full max-w-lg rounded-lg bg-background shadow-md ring-1 ring-foreground/10";
  return (
    <div data-page="" tabIndex={0} role="region" aria-label={`Preview of ${file.name}`} className="flex min-h-0 flex-1 overflow-y-auto bg-muted p-4 -outline-offset-2 outline-ring focus-visible:outline-2 sm:p-6">
      <div ref={page} className="m-auto w-full">
        {picture ? (
          <img src={picture} alt={file.name} className="mx-auto max-h-full max-w-full rounded-lg shadow-md" />
        ) : content?.type === "text" ? (
          <article className={cn(sheet, "space-y-3 px-5 py-6 text-sm leading-6 sm:min-h-104 sm:px-12 sm:py-12")}>
            {content.title && <h3 className="mb-5 text-2xl font-semibold text-balance">{content.title}</h3>}
            {content.text.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </article>
        ) : content?.type === "table" ? (
          <div className={cn(sheet, "overflow-x-auto")}>
            <table className="w-full tabular-nums">
              <tbody className="divide-y">
                {content.rows.map((row, index) => (
                  <tr key={index} className={cn(index === 0 && "bg-green-soft text-left font-medium text-green-ink")}>
                    {row.map((cell, column) => {
                      const Cell = index ? "td" : "th";
                      return (
                        <Cell key={column} scope={index ? undefined : "col"} className={cn("px-4 py-2.5", column > 0 && "border-l text-right")}>
                          {cell}
                        </Cell>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid justify-items-center gap-4 text-center">
            <FilePicture file={file} className="h-40 w-48" />
            <p className="max-w-60 text-pretty text-muted-foreground">There is no preview for this kind of file.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Arrow({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

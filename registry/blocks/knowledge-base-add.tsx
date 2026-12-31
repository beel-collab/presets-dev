"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { useFileDrop } from "@/components/presets/file-drop";
import { readAddresses } from "@/components/presets/knowledge-base-parts";
import { describeAccept, fitsAccept, formatSize } from "@/components/presets/upload-queue";
import { cn } from "@/lib/utils";

export interface KnowledgeAddProps {
  accept: string;
  maxSize: number;
  locale: string;
  onFiles: (files: File[]) => void;
  /** Takes addresses or a note. Returns what is wrong with it. */
  onText: (text: string) => string | void;
}

/** One box for everything. It sees by itself whether people paste an address, write a note or drop files. */
export function KnowledgeAdd({ accept, maxSize, locale, onFiles, onText }: KnowledgeAddProps) {
  const [text, setText] = useState("");
  const [problem, setProblem] = useState("");
  const area = useRef<HTMLFormElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const drag = useFileDrop(area, { wholePage: true, disabled: false, onFiles: take });
  const pages = readAddresses(text).length;
  const limits = `${describeAccept(accept, locale)}, up to ${formatSize(maxSize, locale)}`;

  function take(files: File[]) {
    const wrong = files.filter((file) => !fitsAccept(accept, file.type, file.name));
    const big = files.filter((file) => !wrong.includes(file) && file.size > maxSize);
    const empty = files.filter((file) => !wrong.includes(file) && file.size === 0);
    const good = files.filter((file) => ![...wrong, ...big, ...empty].includes(file));
    const names = (list: File[]) => new Intl.ListFormat(locale).format(list.map(({ name }) => name));
    setProblem(
      [
        wrong.length > 0 && `${names(wrong)} cannot be read. Choose ${describeAccept(accept, locale)}.`,
        big.length > 0 && `${names(big)} is too big. The limit is ${formatSize(maxSize, locale)}.`,
        empty.length > 0 && `${names(empty)} is empty, or a folder.`,
      ]
        .filter(Boolean)
        .join(" "),
    );
    if (good.length > 0) onFiles(good);
  }

  function submit() {
    if (!text.trim()) return;
    const wrong = onText(text) ?? "";
    setProblem(wrong);
    if (!wrong) setText("");
  }

  function press(event: KeyboardEvent) {
    // An address has one line, so Enter adds it. In a note, Enter makes a new line.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || (pages === 0 && !event.ctrlKey && !event.metaKey)) return;
    event.preventDefault();
    submit();
  }

  return (
    <div>
      <form
        ref={area}
        aria-label="Add a source"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className={cn("relative rounded-xl border border-input bg-card outline-ring transition-colors has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:-outline-offset-1", problem && "border-destructive")}
      >
        <textarea
          aria-label="Address of a page, or a note"
          aria-describedby={problem ? "knowledge-base-problem" : undefined}
          placeholder="Paste an address, a note, or files"
          value={text}
          rows={1}
          onChange={(event) => {
            setText(event.target.value);
            setProblem("");
          }}
          onKeyDown={press}
          className="block field-sizing-content max-h-60 min-h-12 w-full resize-none bg-transparent px-4 pt-3.5 pb-1 text-base leading-6 outline-none placeholder:text-muted-foreground sm:text-sm sm:leading-5"
        />
        {problem && (
          <p id="knowledge-base-problem" role="alert" className="px-4 pb-1 text-pretty text-destructive wrap-anywhere">
            {problem}
          </p>
        )}
        <div className="flex items-center gap-3 p-2">
          <Button variant="ghost" size="sm" className="px-2 pointer-coarse:h-11" onClick={() => picker.current?.click()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3M12 15V4M8 8l4-4 4 4" />
            </svg>
            Choose files
          </Button>
          <Button type="submit" size="sm" variant={text.trim() ? "default" : "secondary"} disabled={!text.trim()} focusableWhenDisabled className="ml-auto pointer-coarse:h-11">
            {pages > 1 ? `Add ${pages} pages` : pages === 1 ? "Add page" : text.trim() ? "Add note" : "Add"}
          </Button>
        </div>
        <input
          ref={picker}
          type="file"
          multiple
          hidden
          accept={accept}
          onChange={(event) => {
            take([...(event.target.files ?? [])]);
            event.target.value = "";
          }}
        />
        {drag && (
          <div className="pointer-events-none absolute -inset-px grid place-items-center rounded-xl border border-primary bg-[color-mix(in_oklab,var(--chosen)_40%,var(--card))] font-medium text-chosen-ink motion-safe:transition-opacity motion-safe:duration-150 motion-safe:starting:opacity-0">
            {drag.count > 1 ? `Drop to add ${drag.count} files` : "Drop to add the file"}
          </div>
        )}
      </form>
      <p className="mt-2 px-4 text-xs text-pretty text-muted-foreground">{limits}</p>
    </div>
  );
}

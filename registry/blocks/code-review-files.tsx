"use client";

import { useMemo } from "react";
import { Counts } from "@/components/presets/code-review-file";
import { type Edit, readRows } from "@/components/presets/code-review-lines";
import type { Review } from "@/components/presets/code-review-state";
import { Check } from "@/components/presets/code-review-thread";
import { count, fileName, openCount, type ReviewFile } from "@/components/presets/code-review-types";
import { Progress } from "@/components/presets/progress";
import { cn } from "@/lib/utils";

export interface FileListProps {
  review: Review;
  title?: string;
  current: string;
  onGo: (path: string) => void;
}

/** Every changed file, and how far the viewer is. */
export function FileList({ review, title, current, onGo }: FileListProps) {
  const { files, threads, editsOf } = review;
  const viewed = `${files.filter(({ viewed }) => viewed).length} of ${files.length} viewed`;
  // Only the texts matter here, not the marks.
  const texts = JSON.stringify(files.map(({ path, before, after }) => ({ file: { path, before, after }, edits: editsOf(path) })));
  const sizes = useMemo(
    () =>
      (JSON.parse(texts) as { file: ReviewFile; edits: Edit[] }[]).map(({ file, edits }) => {
        const rows = readRows(file, edits);
        return { added: rows.filter(({ kind }) => kind === "added").length, removed: rows.filter(({ kind }) => kind === "removed").length };
      }),
    [texts],
  );

  return (
    <>
      <Progress value={files.filter(({ viewed }) => viewed).length} max={files.length} label={title} aria-label="Files viewed" valueText={viewed} done="All viewed" className="px-2 pb-3" />
      <ul>
        {files.map((file, index) => {
          const { path, viewed } = file;
          const open = openCount(threads.filter((thread) => thread.path === path));
          return (
            <li key={path}>
              <button
                type="button"
                aria-current={path === current || undefined}
                onClick={() => onGo(path)}
                className="group flex w-full cursor-pointer items-start gap-2 rounded-md px-2 py-2 text-left text-sm -outline-offset-2 outline-ring transition-colors hover:bg-accent focus-visible:outline-2 aria-current:bg-secondary pointer-coarse:py-2.5"
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 leading-5">
                    <span title={path} className={cn("truncate font-medium", viewed && "text-muted-foreground", file.after === undefined && file.before !== undefined && "line-through")}>
                      {fileName(path)}
                    </span>
                    {viewed && <Check className="size-3.5 text-success" />}
                    {viewed && <span className="sr-only">Viewed</span>}
                  </span>
                  <span className="flex gap-2 text-xs/5 text-muted-foreground">
                    <Counts {...sizes[index]} />
                    {open > 0 && <span className="truncate">{count(open, "comment")}</span>}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

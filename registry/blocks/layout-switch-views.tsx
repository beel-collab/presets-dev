"use client";

import type { ReactNode } from "react";
import type { Layout } from "@/components/presets/layout-switch-save";
import { day, type LayoutViewProps, number, PickBox, type Poster, PosterPicture, StageMark, stages, StageSelect, Title } from "@/components/presets/layout-switch-parts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { cn } from "@/lib/utils";

const tint = "bg-chosen/50";

function ListView({ posters, chosen, ...props }: LayoutViewProps) {
  return (
    <ul aria-label="Posters">
      {posters.map((poster) => {
        const isChosen = chosen.includes(poster.id);
        return (
          <li key={poster.id} data-item={poster.id} className={cn("flex items-center gap-3 border-b px-4 py-3 transition-colors last:border-0 hover:bg-accent/60 @2xl:gap-4", isChosen && cn(tint, "hover:bg-chosen/70"))}>
            <PickBox poster={poster} isChosen={isChosen} {...props} />
            <PosterPicture poster={poster} className="w-12" />
            <div className="min-w-0 flex-1">
              <div className="flex">
                <Title poster={poster} {...props} />
              </div>
              <p className="truncate text-muted-foreground">
                <span data-part="customer" className="inline-block">
                  {poster.customer}
                </span>
                <span className="@max-lg:hidden">, {poster.size}</span>
              </p>
              <p className="truncate text-muted-foreground @max-lg:hidden">{poster.note}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <StageSelect poster={poster} {...props} />
              <p className="text-xs text-muted-foreground tabular-nums">
                <span data-part="copies" className="inline-block @max-lg:hidden">
                  {number(poster.copies)} copies
                </span>
                <span className="@max-lg:hidden">, </span>
                <Due poster={poster} />
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function GridView({ posters, chosen, ...props }: LayoutViewProps) {
  return (
    <ul aria-label="Posters" className="grid grid-cols-2 gap-x-4 gap-y-6 p-4 @xl:grid-cols-3 @3xl:grid-cols-4 @5xl:grid-cols-5">
      {posters.map((poster) => {
        const isChosen = chosen.includes(poster.id);
        return (
          <li key={poster.id} data-item={poster.id} className="group/tile min-w-0">
            <div className="relative">
              <PosterPicture poster={poster} className="w-full rounded-md" />
              <span className={cn("pointer-events-none absolute inset-0 rounded-md ring-primary ring-offset-2 ring-offset-card transition-shadow", isChosen && "ring-2")} />
              <PickBox poster={poster} isChosen={isChosen} {...props} className="absolute top-2 left-2 rounded-[5px] shadow-sm" />
            </div>
            <div className="mt-2.5 flex">
              <Title poster={poster} {...props} />
            </div>
            <p className="truncate text-muted-foreground">
              <span data-part="customer" className="inline-block">
                {poster.customer}
              </span>
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <StageSelect poster={poster} {...props} />
              <Due poster={poster} className="text-xs text-muted-foreground" />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function BoardView({ posters, chosen, ...props }: LayoutViewProps) {
  return (
    <div className="flex min-h-full w-max min-w-full items-stretch gap-3 p-3 @2xl:p-4">
      {stages.map(({ id: stage, title }) => {
        const here = posters.filter((poster) => poster.stage === stage);
        return (
          <section key={stage} aria-label={title} className="relative w-52 min-w-0 flex-1 px-2 pb-2 @max-2xl:w-60">
            <span data-enter="" className="absolute inset-0 -z-10 rounded-xl bg-muted" />
            <h3 data-head="" data-enter="" className="sticky top-0 z-10 -mx-2 flex h-11 items-center gap-2 rounded-xl bg-muted px-4 font-medium">
              <StageMark stage={stage} className="text-muted-foreground" />
              {title}
              <span className="ml-auto text-xs font-normal text-muted-foreground tabular-nums">
                {here.length} <span className="sr-only">posters</span>
              </span>
            </h3>
            {here.length === 0 && <p className="px-2 py-4 text-muted-foreground">Nothing here now.</p>}
            <ul className="space-y-2">
              {here.map((poster) => {
                const isChosen = chosen.includes(poster.id);
                return (
                  <li key={poster.id} data-item={poster.id} className="relative flex gap-3 p-2.5">
                    <span data-enter="" className={cn("absolute inset-0 -z-10 rounded-lg border bg-card shadow-xs transition-[border-color,box-shadow]", isChosen && "border-primary ring-1 ring-primary")} />
                    <div className="relative shrink-0">
                      <PosterPicture poster={poster} className="w-14" />
                      <PickBox poster={poster} isChosen={isChosen} {...props} className="absolute top-1 left-1 rounded-[5px] shadow-sm" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex">
                        <Title poster={poster} {...props} />
                      </div>
                      <p className="flex gap-2 text-xs leading-5 text-muted-foreground">
                        <span data-part="customer" className="min-w-0 flex-1 truncate">
                          {poster.customer}
                        </span>
                        <Due poster={poster} className="shrink-0" />
                      </p>
                      <div className="mt-auto flex">
                        <StageSelect poster={poster} {...props} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function TableView({ posters, chosen, sort, onSort, ...props }: LayoutViewProps) {
  const head = (by: typeof sort.by) => ({ sort: sort.by !== by ? "none" : sort.isDown ? "descending" : "ascending", onSort: () => onSort(by) }) as const;
  return (
    <Table label="Posters">
      <TableHeader data-head="" data-enter="" className="sticky top-0 z-10 border-b-0 bg-card shadow-[inset_0_-1px_var(--border)]">
        <TableRow>
          <TableHead className="w-10 pr-0 @2xl:first:pl-4">
            <span className="sr-only">Chosen</span>
          </TableHead>
          <TableHead {...head("title")}>Poster</TableHead>
          <TableHead className="@max-2xl:hidden">Customer</TableHead>
          <TableHead className="@max-2xl:hidden">Size</TableHead>
          <TableHead className="@max-lg:px-1">
            <span className="@max-lg:sr-only">Stage</span>
          </TableHead>
          <TableHead align="end" {...head("copies")}>
            Copies
          </TableHead>
          <TableHead align="end" {...head("due")} className="@max-sm:hidden @2xl:last:pr-4">
            Due
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {posters.map((poster) => {
          const isChosen = chosen.includes(poster.id);
          return (
            <TableRow key={poster.id} data-item={poster.id} className={cn(isChosen && cn(tint, "in-[tbody]:hover:bg-chosen/70"))}>
              <TableCell className="pr-0 @2xl:first:pl-4">
                <PickBox poster={poster} isChosen={isChosen} {...props} className="align-middle" />
              </TableCell>
              <TableCell className="w-2/5 max-w-0 @max-lg:w-full">
                <div className="flex items-center gap-3">
                  <PosterPicture poster={poster} className="w-6" />
                  <Title poster={poster} {...props} />
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground @max-2xl:hidden">
                <span data-part="customer" className="inline-block">
                  {poster.customer}
                </span>
              </TableCell>
              <TableCell className="text-muted-foreground @max-2xl:hidden">{poster.size}</TableCell>
              <TableCell className="@max-lg:px-1">
                <StageSelect poster={poster} isSmall {...props} />
              </TableCell>
              <TableCell align="end">
                <span data-part="copies" className="inline-block">
                  {number(poster.copies)}
                </span>
              </TableCell>
              <TableCell align="end" className="@max-sm:hidden @2xl:last:pr-4">
                <Due poster={poster} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function Due({ poster, className }: { poster: Poster; className?: string }) {
  return (
    <time data-part="due" dateTime={poster.due} className={cn("inline-block whitespace-nowrap tabular-nums", className)}>
      <span className="sr-only">Due </span>
      {day(poster.due)}
    </time>
  );
}

export const views: Record<Layout, (props: LayoutViewProps) => ReactNode> = { list: ListView, grid: GridView, board: BoardView, table: TableView };

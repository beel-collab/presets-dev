"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { EmptyState } from "@/components/presets/empty-state";
import { useLayoutMove } from "@/components/presets/layout-switch-move";
import { number, type Poster, type PosterSort, type SortBy, type Stage, StageItems } from "@/components/presets/layout-switch-parts";
import { type Layout, saveLayout } from "@/components/presets/layout-switch-save";
import { views } from "@/components/presets/layout-switch-views";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { toast } from "@/components/presets/toast";
import { cn } from "@/lib/utils";

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);
const options = [
  { value: "list", label: "List", icon: icon("M4 5h4v5H4zM4 14h4v5H4zM12 7.5h8M12 16.5h8") },
  { value: "grid", label: "Grid", icon: icon("M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.500V20H4zM13.5 13.500H20V20h-6.500z") },
  { value: "board", label: "Board", icon: icon("M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z") },
  { value: "table", label: "Table", icon: icon("M4 5h16v14H4zM4 10h16M4 14.500h16M10 5v14") },
] as const;
const sorts = { due: "Due first", title: "By name", copies: "Most copies" };
const isDownFirst = (by: SortBy) => by === "copies";
const count = (many: number) => `${number(many)} ${many === 1 ? "poster" : "posters"}`;

export type { Layout, Poster, Stage };

export interface LayoutSwitchProps {
  posters: Poster[];
  title?: string;
  /** What this person chose the last time. Read it on the server: see readLayout. */
  defaultLayout?: Layout;
  /** Called when people choose a layout, to remember it. */
  onLayoutChange?: (layout: Layout) => void;
  /** Saves the new stage. Throw an error when it did not work, and the posters go back. */
  onStageChange: (ids: string[], stage: Stage) => Promise<unknown>;
  /** The address of one poster. */
  hrefOf: (poster: Poster) => string;
  /** Give it a height, since the items scroll inside of it. */
  className?: string;
}

/** One collection as a list, a grid, a board or a table. The items move from one to the other. */
export function LayoutSwitch({
  posters: source,
  title = "Posters",
  defaultLayout = "list",
  onLayoutChange = saveLayout,
  onStageChange,
  hrefOf,
  className,
}: LayoutSwitchProps) {
  const [layout, setLayout] = useState(defaultLayout);
  /** Stages that people changed here, on top of what came from the server. */
  const [moved, setMoved] = useState<Record<string, Stage>>({});
  const [chosen, setChosen] = useState<string[]>([]);
  const [sort, setSort] = useState<PosterSort>({ by: "due", isDown: false });
  const [seen, setSeen] = useState(source);
  // What the server sends counts more than what people changed here before.
  if (seen !== source) {
    const old = new Map(seen.map(({ id, stage }) => [id, stage]));
    setSeen(source);
    setMoved(Object.fromEntries(Object.entries(moved).filter(([id]) => source.some((one) => one.id === id && one.stage === old.get(id)))));
  }
  /** For each poster: how many saves are on their way, the newest one, and the stage the server has. */
  const saves = useRef(new Map<string, { open: number; turn: number; kept: Stage }>());
  const line = useRef(Promise.resolve());
  const last = useRef<string>(null);
  const view = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { remember, onFocus } = useLayoutMove(view);

  const posters = source.map((poster) => ({ ...poster, stage: moved[poster.id] ?? poster.stage })).sort((a, b) => {
    const order = sort.by === "copies" ? a.copies - b.copies : a[sort.by].localeCompare(b[sort.by]);
    return (sort.isDown ? -order : order) || a.title.localeCompare(b.title);
  });
  const picked = posters.filter(({ id }) => chosen.includes(id));
  const copies = (some: Poster[]) => number(some.reduce((sum, one) => sum + one.copies, 0));
  const stage = picked.every((one) => one.stage === picked[0].stage) ? picked[0]?.stage : undefined;

  function choose(id: string, isRange: boolean) {
    const isOn = !chosen.includes(id);
    const all = posters.map((poster) => poster.id);
    const [from, to] = [all.indexOf(last.current ?? id), all.indexOf(id)].sort((a, b) => a - b);
    const some = isRange && from >= 0 ? all.slice(from, to + 1) : [id];
    setChosen(isOn ? [...new Set([...chosen, ...some])] : chosen.filter((one) => !some.includes(one)));
    last.current = id;
  }

  function sortBy(by: SortBy, isDown = isDownFirst(by)) {
    remember("order");
    setSort({ by, isDown });
  }

  function move(ids: string[], next: Stage) {
    const mine = posters.flatMap(({ id, stage }) => {
      if (!ids.includes(id)) return [];
      const save = saves.current.get(id) ?? { open: 0, turn: 0, kept: stage };
      saves.current.set(id, save);
      if (save.open === 0) save.kept = stage;
      save.open++;
      return { id, save, turn: ++save.turn };
    });
    const wasInside = ids.length === 1 && layout === "board";
    remember("order");
    flushSync(() => setMoved((now) => ({ ...now, ...Object.fromEntries(ids.map((id) => [id, next])) })));
    // On the board the card is now in another column, and its button is a new one.
    if (wasInside) {
      const card = view.current?.querySelector<HTMLElement>(`[data-item="${CSS.escape(ids[0])}"]`);
      card?.querySelector<HTMLElement>("[data-stage]")?.focus({ preventScroll: true });
      card?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    // One after the other, so the newest stage is the last to arrive.
    line.current = line.current.then(async () => {
      try {
        await onStageChange(ids, next);
        for (const { save } of mine) save.kept = next;
      } catch {
        // People may have chosen another stage since then. That one still counts.
        const back = mine.filter(({ save, turn }) => save.turn === turn).map(({ id, save }) => [id, save.kept]);
        if (view.current) remember("order");
        setMoved((now) => ({ ...now, ...Object.fromEntries(back) }));
        toast("The stage was not saved", { type: "error", description: "Check your connection and try again." });
      }
      for (const { save } of mine) save.open--;
    });
  }

  const View = views[layout];
  return (
    <Card data-slot="layout-switch" className={cn("@container flex h-[44rem] max-h-[calc(100dvh-2rem)] w-full flex-col gap-0 overflow-hidden p-0 text-sm", className)}>
      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-3 border-b px-4 py-3">
        <h2 ref={heading} tabIndex={-1} className="mr-auto text-lg font-semibold outline-none">
          {title}
        </h2>
        <Select value={sort.by} onValueChange={(by) => by && sortBy(by)} items={sorts}>
          <SelectTrigger aria-label="Order" className="w-auto border-transparent bg-transparent pointer-coarse:h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(sorts).map(([by, name]) => (
              <SelectItem key={by} value={by} className="pointer-coarse:min-h-11">
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <SegmentedControl
          aria-label="Layout"
          options={options}
          value={layout}
          onValueChange={(next) => {
            remember("layout");
            setLayout(next);
            onLayoutChange(next);
          }}
          className="@max-lg:w-full @max-lg:[&_svg]:hidden"
        />
      </header>

      <div
        ref={view}
        onFocus={onFocus}
        // Shift and a click choose a range. Without this, the browser also marks the text in between.
        onMouseDown={(event) => event.shiftKey && event.preventDefault()}
        className={cn("relative isolate min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-anchor:none] *:data-[slot=table-box]:overflow-visible", layout === "board" ? "overflow-x-auto" : "overflow-x-hidden")}
      >
        {posters.length ? (
          <View posters={posters} chosen={chosen} onChoose={choose} onStage={move} hrefOf={hrefOf} sort={sort} onSort={(by) => sortBy(by, by === sort.by ? !sort.isDown : undefined)} />
        ) : (
          <EmptyState as="h3" title="No posters yet" description="New orders show up here, in the layout you like." className="h-full justify-center" />
        )}
      </div>

      <footer className="flex h-12 shrink-0 items-center gap-2 border-t px-4">
        <p role="status" className={cn("mr-auto tabular-nums", picked.length === 0 && "text-muted-foreground")}>
          {picked.length > 0 ? `${picked.length} of ${number(posters.length)} chosen` : count(posters.length)}
          <span className={cn(picked.length > 0 && "@max-md:sr-only")}>, {copies(picked.length ? picked : posters)} copies</span>
        </p>
        {picked.length > 0 && (
          <>
            <Select value={stage ?? null} onValueChange={(next) => next && move(picked.map(({ id }) => id), next)}>
              <SelectTrigger aria-label="Set the stage of all chosen posters" className="w-auto pointer-coarse:h-11">
                Set stage
              </SelectTrigger>
              <SelectContent className="min-w-36">
                <StageItems />
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              className="pointer-coarse:h-11"
              onClick={() => {
                flushSync(() => setChosen([]));
                heading.current?.focus({ preventScroll: true });
              }}
            >
              Clear
            </Button>
          </>
        )}
      </footer>
    </Card>
  );
}

"use client";

import { Menu } from "@base-ui/react/menu";
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AppSidebar, type AppSidebarFrame } from "@/components/presets/app-sidebar";
import { Button } from "@/components/presets/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/presets/dropdown-menu";
import { EmptyState } from "@/components/presets/empty-state";
import { CardFace, cardLook, Icon, KanbanCard, titleLook } from "@/components/presets/kanban-card";
import { Count, KanbanColumn } from "@/components/presets/kanban-column";
import { KanbanDetails } from "@/components/presets/kanban-details";
import { useCardDrag } from "@/components/presets/kanban-drag";
import { KanbanFilters, matches, noFilters } from "@/components/presets/kanban-filters";
import { cardElement, type DropPlace, isOneColumn } from "@/components/presets/kanban-lanes";
import { aboveOf, type Change, columns, KanbanContext, type SaveTask, type Task, useTasks, usualArea } from "@/components/presets/kanban-state";
import { Skeleton } from "@/components/presets/skeleton";
import { toast } from "@/components/presets/toast";
import { cn } from "@/lib/utils";

export interface KanbanProps extends AppSidebarFrame {
  /** The name of the project, at the top. */
  project: string;
  /** The day it is for the person, as "YYYY-MM-DD". It decides what is late. */
  today: string;
  /** The names of everyone who can do a task. */
  people: string[];
  /** The tasks to start with. They are read once, when loading is over. Without them, the board shows that it is loading. */
  tasks?: Task[];
  loading?: boolean;
  /** Shows a message with a button to try again. */
  onRetry?: () => void;
  /** Saves one task and the id of the task above it. Without a task, it was deleted. Throw an error when it did not work. */
  onSave: SaveTask;
}

const none: Task[] = [];

// Where several columns stand side by side, the edges fade when there is more on that side. The fade is narrow, so the cards stay easy to read.
const fade = `
@property --board-start { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --board-end { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes board-start { to { --board-start: 1.25rem; } }
@keyframes board-end { from { --board-end: 1.25rem; } to { --board-end: 0px; } }
@supports (animation-timeline: scroll()) {
  @container (min-width: 42rem) {
    [data-slot=kanban-board] {
      mask-image: linear-gradient(to right, transparent, #000 var(--board-start), #000 calc(100% - var(--board-end)), transparent);
      animation: board-start linear both, board-end linear both;
      animation-timeline: scroll(self x), scroll(self x);
      animation-range: 0 4rem, calc(100% - 4rem) 100%;
    }
  }
}`;

// Your server can give it another id later. Then map one to the other in onSave.
const newId = () => `new-${Date.now()}`;
const nameOf = (column: string) => columns.find(({ id }) => id === column)?.name ?? column;
const isDone = (task: Task) => columns.some(({ id, done }) => id === task.column && done);

/** The tasks of one project, in columns. Cards move with the mouse, a finger, the keys or a menu. */
export function Kanban({ loading: isLoading = false, today, people: all, ...props }: KanbanProps) {
  const loading = isLoading || (!props.tasks && !props.onRetry);
  const people = all.join("\n");
  const known = useMemo(() => ({ today, people: people ? people.split("\n") : [] }), [today, people]);
  // A new board starts when loading ends, and takes the tasks once. Later answers cannot overwrite what people did.
  return (
    <KanbanContext value={known}>
      <Board key={loading ? "loading" : props.onRetry ? "failed" : "ready"} {...props} today={today} loading={loading} />
    </KanbanContext>
  );
}

function Board({ project, today, tasks: first = none, loading, onRetry, onSave, ...frame }: Omit<KanbanProps, "people" | "loading"> & { loading: boolean }) {
  const { tasks, unsaved, past, future, change, undo, redo } = useTasks(first, onSave);
  const [filters, setFilters] = useState(noFilters);
  const [open, setOpen] = useState<{ id: string; isOpen: boolean }>();
  const [adding, setAdding] = useState<string>();
  const [tabStop, setTabStop] = useState<string>();
  const [page, setPage] = useState(0);
  const [message, setMessage] = useState("");
  const [menu] = useState(() => Menu.createHandle<string>());
  const board = useRef<HTMLDivElement>(null);
  /** What gets the focus when a menu or the drawer closes. */
  const goBack = useRef<{ card?: string; column: string }>(undefined);

  const lanes = columns.map((column) => {
    const all = tasks.filter((task) => task.column === column.id);
    return { column, all, shown: all.filter((task) => matches(task, filters, today)) };
  });
  const visible = lanes.flatMap(({ shown }) => shown);
  const stop = visible.some(({ id }) => id === tabStop) ? tabStop : visible[0]?.id;
  const find = (id: string) => tasks.find((task) => task.id === id);

  const { active, showCopy, remember, onPointerDown, onLiftedKey, onBlur, isAfterDrag } = useCardDrag({
    board,
    onLift: (id, place) => setMessage(`${find(id)?.title} lifted. ${spell(place)} Move it with the arrow keys. Press Space to put it down or Escape to cancel.`),
    onStep: (place) => setMessage(spell(place)),
    onCancel: (id) => setMessage(`${find(id)?.title} stays where it was.`),
    onDrop: (id, place) => move(id, place.column, place.above ?? (place.below ? aboveOf(tasks.filter((task) => task.id !== id), place.below) : undefined)),
  });

  function spell({ column, position, total }: DropPlace) {
    return `${nameOf(column)}, ${position} of ${total}.`;
  }

  /** Everything that changes a task goes through here, so everything can be undone. */
  function apply(step: Change, isQuiet = false) {
    if (!isQuiet) setMessage(step.text);
    change(step);
  }

  function move(id: string, column: string, above?: string) {
    const task = find(id);
    if (!task) return;
    const text = task.column === column ? `Moved “${task.title}”` : `Moved “${task.title}” to ${nameOf(column)}`;
    apply({ id, before: { task, above: aboveOf(tasks, id) }, after: { task: { ...task, column }, above }, text });
  }

  function edit(id: string, part: Partial<Task>, what: string, key?: string) {
    const task = find(id);
    if (!task) return;
    const above = aboveOf(tasks, id);
    // In a new column it starts at the top, where people see it.
    const isMoved = part.column !== undefined && part.column !== task.column;
    if (isMoved) remember(id);
    apply({ id, before: { task, above }, after: { task: { ...task, ...part }, above: isMoved ? undefined : above }, text: `${what}: “${task.title}”`, key }, key !== undefined);
  }

  function remove(id: string) {
    const task = find(id);
    const lane = lanes.find(({ column }) => column.id === task?.column);
    if (!task || !lane) return;
    const at = lane.shown.findIndex((one) => one.id === id);
    goBack.current = { column: task.column, card: (lane.shown[at + 1] ?? lane.shown[at - 1])?.id };
    remember();
    const step: Change = { id, before: { task, above: aboveOf(tasks, id) }, text: `Deleted “${task.title}”` };
    apply(step);
    setOpen((now) => now && { ...now, isOpen: false });
    toast(step.text, { action: { label: "Undo", onClick: () => revert(step, "undo") } });
  }

  function add(column: string, title: string) {
    // A new task has to match the filter, or it would be gone at once.
    const task: Task = { id: newId(), title, column, area: filters.areas[0] ?? usualArea, owner: filters.people[0] };
    if (!matches(task, filters, today)) setFilters({ ...filters, search: "", isSoon: false });
    remember();
    apply({ id: task.id, after: { task, above: tasks.findLast((one) => one.column === column)?.id }, text: `Added “${title}”` });
    requestAnimationFrame(() => cardElement(board.current, task.id)?.scrollIntoView({ block: "nearest" }));
  }

  function revert(step: Change, way: "undo" | "redo") {
    remember(step.id);
    if (way === "undo") undo(step);
    else redo(step);
    setMessage(`${way === "undo" ? "Undone" : "Done again"}: ${step.text}`);
    requestAnimationFrame(() => {
      const card = cardElement(board.current, step.id);
      if (card && board.current && !isOneColumn(board.current)) card.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  }

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z" || active) return;
      // In a text, these keys undo the typing.
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]")) return;
      event.preventDefault();
      const step = event.shiftKey ? future : past;
      if (step) revert(step, event.shiftKey ? "redo" : "undo");
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  });

  function onCardKey(event: KeyboardEvent, id: string) {
    if (onLiftedKey(event, id)) return;
    const lane = lanes.findIndex(({ shown }) => shown.some((task) => task.id === id));
    const list = lanes[lane].shown;
    const at = list.findIndex((task) => task.id === id);
    let next: Task | undefined;
    if (event.key === "ArrowUp") next = list[at - 1];
    else if (event.key === "ArrowDown") next = list[at + 1];
    else if (event.key === "Home") next = list[0];
    else if (event.key === "End") next = list.at(-1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      const others = event.key === "ArrowLeft" ? lanes.slice(0, lane).reverse() : lanes.slice(lane + 1);
      const near = others.find(({ shown }) => shown.length > 0)?.shown;
      next = near?.[Math.min(at, near.length - 1)];
    } else return;
    event.preventDefault();
    if (next) cardElement(board.current, next.id)?.querySelector<HTMLElement>("[data-open]")?.focus();
  }

  function focusAfter() {
    if (!goBack.current) return null;
    const { card, column } = goBack.current;
    const own = card && cardElement(board.current, card)?.querySelector<HTMLElement>("[data-open]");
    return own || board.current?.querySelector<HTMLElement>(`[data-add="${column}"]`);
  }

  function show(id: string) {
    goBack.current = { card: id, column: find(id)?.column ?? columns[0].id };
    setOpen({ id, isOpen: true });
  }

  function startAdding(column: string) {
    setAdding(column);
    board.current?.children[columns.findIndex(({ id }) => id === column)]?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }

  const flying = active && find(active.id);
  const isEmpty = tasks.length === 0 && adding === undefined;

  return (
    <AppSidebar {...frame}>
      <style href="presets-kanban" precedence="default">
        {fade}
      </style>
      {/* The top bar of the small layout is 3.5rem high. */}
      <div className="h-[calc(100dvh-3.5rem)] @4xl:h-dvh">
        <div className="@container flex h-full flex-col">
          <header className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-3 px-4 pt-3 pb-3 @2xl:px-6 @2xl:pt-4">
            <h1 className="min-w-0 flex-1 truncate text-xl font-semibold tracking-tight @2xl:text-2xl">{project}</h1>
            <Button
              variant="ghost"
              size="icon"
              aria-label={past ? `Undo: ${past.text}` : "Undo"}
              title="Undo"
              disabled={!past}
              focusableWhenDisabled
              onClick={() => past && revert(past, "undo")}
              className="text-muted-foreground"
            >
              <Icon path="M8 4 4 8l4 4M4 8h10a5.5 5.5 0 0 1 0 11H9" />
            </Button>
            <Button className="hidden @2xl:inline-flex" disabled={loading || Boolean(onRetry)} onClick={() => startAdding(columns[0].id)}>
              Add task
            </Button>
            <div className="flex basis-full">
              <KanbanFilters filters={filters} onChange={setFilters} />
            </div>
          </header>

          {/* The names of the columns, when there is room for only one of them. While a card is up, holding it over a name goes there. */}
          <nav aria-label="Columns" className="flex shrink-0 overflow-x-auto border-b px-2 [scrollbar-width:none] @2xl:hidden">
            {lanes.map(({ column, all, shown }, index) => (
              <button
                key={column.id}
                type="button"
                data-column-tab
                aria-current={index === page || undefined}
                onClick={() => board.current?.scrollTo({ left: index * board.current.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}
                className="flex h-10 pointer-coarse:h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 border-b-2 border-transparent px-2 text-sm font-medium whitespace-nowrap text-muted-foreground outline-ring transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current=true]:border-primary aria-[current=true]:text-foreground"
              >
                {column.name}
                {!loading && <Count total={all.length} shown={shown.length} />}
              </button>
            ))}
          </nav>

          {onRetry && !loading ? (
            <Middle>
              <EmptyState kind="error" as="h2" title="The tasks did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} />
            </Middle>
          ) : isEmpty && !loading ? (
            <Middle>
              <EmptyState as="h2" title="No tasks yet" description="Add the first thing that has to be done." action={<Button onClick={() => startAdding(columns[0].id)}>Add task</Button>} />
            </Middle>
          ) : (
            <div
              ref={board}
              data-slot="kanban-board"
              aria-busy={loading}
              onScroll={({ currentTarget: { scrollLeft, clientWidth } }) => setPage(Math.round(scrollLeft / clientWidth))}
              className="relative flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] @2xl:snap-none @2xl:gap-3 @2xl:px-6 @2xl:pb-6 @2xl:[scrollbar-width:thin]"
            >
              {lanes.map(({ column, all, shown }, index) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  total={all.length}
                  shown={shown.length}
                  loading={loading}
                  isAdding={adding === column.id}
                  onAddingChange={(isAdding) => setAdding(isAdding ? column.id : undefined)}
                  onAdd={(title) => add(column.id, title)}
                >
                  {loading
                    ? [96, 76, 116].slice(index % 2).map((height) => <Skeleton key={height} style={{ height }} className="shrink-0 rounded-lg" />)
                    : shown.map((task) => (
                        <KanbanCard
                          key={task.id}
                          task={task}
                          isDone={isDone(task)}
                          isUnsaved={unsaved.includes(task.id)}
                          isAway={active?.id === task.id}
                          isTabStop={task.id === stop}
                          menu={menu}
                          onOpen={() => !isAfterDrag() && show(task.id)}
                          onFocus={() => setTabStop(task.id)}
                          onBlur={onBlur}
                          onKeyDown={(event) => onCardKey(event, task.id)}
                          onPointerDown={(event) => onPointerDown(event, task.id)}
                        />
                      ))}
                </KanbanColumn>
              ))}
            </div>
          )}
          <p id="kanban-keys" hidden>
            Press Enter to open, Space to move, and the arrow keys to go to other tasks.
          </p>
          <p aria-live="assertive" className="sr-only">
            {message}
          </p>
        </div>
      </div>

      <DropdownMenu handle={menu} onOpenChange={(isOpen) => isOpen && (goBack.current = undefined)}>
        {({ payload }) => {
          const id = payload as string | undefined;
          const lane = lanes.find(({ shown }) => shown.some((task) => task.id === id));
          if (!id || !lane) return null;
          const at = lane.shown.findIndex((task) => task.id === id);
          const step = (column: string, above?: string) => {
            goBack.current = { card: id, column };
            remember(id);
            move(id, column, above);
          };
          const own = tasks.filter((task) => task.id !== id);
          return (
            <DropdownMenuContent align="end" className="w-52" finalFocus={() => (open?.isOpen ? false : (focusAfter() ?? true))}>
              <DropdownMenuItem onClick={() => show(id)}>Open</DropdownMenuItem>
              <DropdownMenuSeparator />
              {columns
                .filter((column) => column !== lane.column)
                .map((column) => (
                  <DropdownMenuItem key={column.id} onClick={() => step(column.id)}>
                    Move to {column.name}
                  </DropdownMenuItem>
                ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled={at === 0} onClick={() => step(lane.column.id, aboveOf(own, lane.shown[at - 1].id))}>
                Move up
              </DropdownMenuItem>
              <DropdownMenuItem disabled={at === lane.shown.length - 1} onClick={() => step(lane.column.id, lane.shown[at + 1].id)}>
                Move down
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => remove(id)}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          );
        }}
      </DropdownMenu>

      <KanbanDetails
        task={open && find(open.id)}
        open={Boolean(open?.isOpen)}
        onClose={() => setOpen((now) => now && { ...now, isOpen: false })}
        onChange={(part, what, key) => open && edit(open.id, part, what, key)}
        onDelete={() => open && remove(open.id)}
        focusAfter={focusAfter}
      />

      {flying &&
        // In the body, so no box around the board can cut it off.
        createPortal(
          <div ref={showCopy} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-40 will-change-transform" style={{ width: active?.width }}>
            <div className={cn(cardLook, "shadow-xl transition-shadow duration-200", active?.isLanding && "shadow-xs")}>
              <span className={titleLook}>{flying.title}</span>
              <CardFace task={flying} isDone={isDone(flying)} />
            </div>
          </div>,
          document.body,
        )}
    </AppSidebar>
  );
}

function Middle({ children }: { children: React.ReactNode }) {
  return <div className="grid flex-1 place-items-center p-6">{children}</div>;
}

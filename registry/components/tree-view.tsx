"use client";

import { type ComponentProps, type KeyboardEvent, memo, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface TreeItem {
  id: string;
  name: string;
  /** Makes it a folder. Use [] for an empty one. */
  children?: TreeItem[];
  /** A folder whose children come later, from loadChildren. */
  hasChildren?: boolean;
  /** Replaces the file or folder icon. */
  icon?: ReactNode;
}

export interface TreeViewProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  /** What is in the tree, such as "Files". Screen readers say it. */
  label: string;
  items: TreeItem[];
  selected?: string;
  defaultSelected?: string;
  onSelect?: (item: TreeItem) => void;
  /** The ids of the open folders. */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** Gets the children of a folder with hasChildren, the first time it opens. */
  loadChildren?: (item: TreeItem) => Promise<TreeItem[]>;
  /** Turns on renaming with F2 or a double click. The new name shows at once. When this fails, the old one comes back. */
  onRename?: (item: TreeItem, name: string) => void | Promise<void>;
}

interface Row {
  item: TreeItem;
  name: string;
  level: number;
  position: number;
  siblings: number;
  isFolder: boolean;
  /** Open, but its children are not here yet. */
  isWaiting: boolean;
  isOpen: boolean;
  isEmpty: boolean;
  parent?: string;
}

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function TreeView({
  label,
  items,
  selected: wantedSelected,
  defaultSelected = "",
  onSelect,
  expanded: wantedExpanded,
  defaultExpanded = [],
  onExpandedChange,
  loadChildren,
  onRename,
  className,
  ...props
}: TreeViewProps) {
  const tree = useRef<HTMLDivElement>(null);
  const [ownSelected, setSelected] = useState(defaultSelected);
  const [ownExpanded, setExpanded] = useState(defaultExpanded);
  const selected = wantedSelected ?? ownSelected;
  const expanded = wantedExpanded ?? ownExpanded;
  const [loaded, setLoaded] = useState<Record<string, TreeItem[]>>({});
  const [failed, setFailed] = useState<string[]>([]);
  // A new name counts only while the item still has the old one, so names from outside always win.
  const [names, setNames] = useState<Record<string, { from: string; to: string }>>({});
  const [renaming, setRenaming] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const [message, setMessage] = useState("");
  const requests = useRef(new Set<string>());
  const typed = useRef({ text: "", at: 0 });

  const rows = useMemo(() => {
    const open = new Set(expanded);
    const found: Row[] = [];
    function add(list: TreeItem[], level: number, parent?: string) {
      list.forEach((item, index) => {
        const children = item.children ?? loaded[item.id];
        const isOpen = open.has(item.id) && children !== undefined;
        const change = names[item.id];
        found.push({
          item,
          name: change?.from === item.name ? change.to : item.name,
          level,
          parent,
          position: index + 1,
          siblings: list.length,
          isFolder: children !== undefined || Boolean(item.hasChildren),
          isOpen,
          isWaiting: open.has(item.id) && children === undefined && Boolean(item.hasChildren) && !failed.includes(item.id),
          isEmpty: isOpen && children.length === 0,
        });
        if (isOpen) add(children, level + 1, item.id);
      });
    }
    add(items, 1);
    return found;
  }, [items, expanded, loaded, failed, names]);

  useEffect(() => {
    for (const { item, name, isWaiting } of rows) {
      if (!isWaiting || !loadChildren || requests.current.has(item.id)) continue;
      requests.current.add(item.id);
      loadChildren(item)
        .then(
          (children) => {
            setLoaded((old) => ({ ...old, [item.id]: children }));
            setMessage(`${name}: ${children.length} ${children.length === 1 ? "item" : "items"}`);
          },
          () => {
            setFailed((old) => [...old, item.id]);
            setMessage(`${name} could not load`);
          },
        )
        .finally(() => requests.current.delete(item.id));
    }
  }, [rows, loadChildren]);

  const focusedRow = useRef<string>(undefined);
  useMoveRows(tree, rows, focusedRow);

  const element = (id: string) => tree.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`);
  const tabStop = [focused, selected, rows[0]?.item.id].find((id) => rows.some(({ item }) => item.id === id));

  function expand(next: string[]) {
    setExpanded(next);
    onExpandedChange?.(next);
  }
  function toggle({ item }: Row) {
    if (failed.includes(item.id)) setFailed(failed.filter((id) => id !== item.id));
    else expand(expanded.includes(item.id) ? expanded.filter((id) => id !== item.id) : [...expanded, item.id]);
  }
  function select({ item }: Row) {
    setSelected(item.id);
    onSelect?.(item);
  }
  async function rename({ item, name: old }: Row, input: string) {
    setRenaming(undefined);
    const name = input.trim();
    if (!name || name === old) return;
    setNames((names) => ({ ...names, [item.id]: { from: item.name, to: name } }));
    try {
      await onRename?.(item, name);
    } catch {
      setNames((names) => Object.fromEntries(Object.entries(names).filter(([id]) => id !== item.id)));
      setMessage(`${old} could not be renamed`);
    }
  }

  function press(event: KeyboardEvent) {
    const index = rows.findIndex(({ item }) => item.id === (event.target as HTMLElement).dataset.id);
    const row = rows[index];
    if (!row || event.metaKey || event.ctrlKey || event.altKey) return;
    const focus = (target?: Row) => target && element(target.item.id)?.focus();
    const { key } = event;

    if (key === "ArrowDown") focus(rows[index + 1]);
    else if (key === "ArrowUp") focus(rows[index - 1]);
    else if (key === "Home") focus(rows[0]);
    else if (key === "End") focus(rows[rows.length - 1]);
    else if (key === "ArrowRight") {
      if (row.isOpen) focus(row.isEmpty ? undefined : rows[index + 1]);
      else if (row.isFolder && !row.isWaiting) toggle(row);
    } else if (key === "ArrowLeft") {
      if (row.isOpen || row.isWaiting) toggle(row);
      else focus(rows.find(({ item }) => item.id === row.parent));
    } else if (key === "Enter" || key === " ") {
      select(row);
      if (row.isFolder && key === "Enter") toggle(row);
    } else if (key === "F2" && onRename) setRenaming(row.item.id);
    else if (key === "*") {
      const closed = rows.filter((other) => other.parent === row.parent && other.isFolder && !expanded.includes(other.item.id));
      expand([...expanded, ...closed.map(({ item }) => item.id)]);
    } else if (key.length === 1) {
      const text = event.timeStamp - typed.current.at < 600 ? typed.current.text + key.toLowerCase() : key.toLowerCase();
      typed.current = { text, at: event.timeStamp };
      // The same letter again goes to the next match. More letters narrow it down.
      const isRepeat = [...text].every((letter) => letter === text[0]);
      const from = isRepeat ? index + 1 : index;
      const wanted = isRepeat ? text[0] : text;
      focus([...rows.slice(from), ...rows.slice(0, from)].find(({ name }) => name.toLowerCase().startsWith(wanted)));
    } else return;
    event.preventDefault();
  }

  const rowOf = (target: EventTarget) => {
    const id = target instanceof HTMLInputElement ? undefined : (target as HTMLElement).closest<HTMLElement>("[data-id]")?.dataset.id;
    return rows.find(({ item }) => item.id === id);
  };

  return (
    <div data-slot="tree-view" className={cn("relative w-full overflow-auto text-sm", className)} {...props}>
      <div
        ref={tree}
        role="tree"
        aria-label={label}
        onKeyDown={press}
        onFocus={(event) => {
          focusedRow.current = rowOf(event.target)?.item.id;
          if (focusedRow.current) setFocused(focusedRow.current);
        }}
        onBlur={() => {
          focusedRow.current = undefined;
        }}
        onClick={(event) => {
          const row = rowOf(event.target);
          if (!row) return;
          select(row);
          if (row.isFolder) toggle(row);
        }}
        onDoubleClick={(event) => {
          const row = onRename && rowOf(event.target);
          if (row) setRenaming(row.item.id);
        }}
      >
        {rows.map((row) => (
          <TreeRow
            key={row.item.id}
            id={row.item.id}
            name={row.name}
            icon={row.item.icon}
            level={row.level}
            position={row.position}
            siblings={row.siblings}
            isFolder={row.isFolder}
            isOpen={row.isOpen}
            isWaiting={row.isWaiting}
            isSelected={row.item.id === selected}
            isTabStop={row.item.id === tabStop}
            note={row.isEmpty ? "Empty" : failed.includes(row.item.id) ? "Could not load. Try again" : undefined}
            onRename={row.item.id === renaming ? (name) => rename(row, name) : undefined}
          />
        ))}
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  );
}

interface TreeRowProps extends Pick<Row, "name" | "level" | "position" | "siblings" | "isFolder" | "isOpen" | "isWaiting"> {
  id: string;
  icon?: ReactNode;
  isSelected: boolean;
  isTabStop: boolean;
  note?: string;
  onRename?: (name: string) => void;
}

// Only rows that change are drawn again, so a thousand of them stay quick.
const TreeRow = memo(function TreeRow({ id, name, icon, level, position, siblings, isFolder, isOpen, isWaiting, isSelected, isTabStop, note, onRename }: TreeRowProps) {
  return (
    <div
      role="treeitem"
      data-id={id}
      tabIndex={isTabStop ? 0 : -1}
      aria-level={level}
      aria-posinset={position}
      aria-setsize={siblings}
      aria-expanded={isFolder ? isOpen : undefined}
      aria-selected={isSelected}
      aria-busy={isWaiting || undefined}
      className={cn(
        "relative flex h-8 cursor-pointer items-center gap-2 rounded-(--radius-button) pr-2 -outline-offset-2 outline-ring select-none hover:bg-accent focus-visible:outline-2 pointer-coarse:h-10",
        isSelected && "bg-secondary font-medium hover:bg-secondary",
      )}
      style={{ paddingLeft: `${(level - 1) * 1.125 + 0.375}rem` }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-3.5 bg-[repeating-linear-gradient(to_right,var(--color-border)_0_1px,transparent_1px_1.125rem)]"
        style={{ width: `${(level - 1) * 1.125}rem` }}
      />
      <span className="grid size-4 shrink-0 place-items-center text-muted-foreground *:col-start-1 *:row-start-1">
        {isFolder && (
          <Icon path="m9 6 6 6-6 6" className={cn("size-3.5 transition-[rotate,opacity] duration-150", isOpen && "rotate-90", isWaiting && "opacity-0")} />
        )}
        {isWaiting && <Icon path="M21 12a9 9 0 1 1-6.2-8.6" className="size-3.5 animate-spin motion-reduce:animate-pulse" />}
      </span>
      <span aria-hidden="true" className={cn("grid shrink-0 [&_svg]:size-4", isFolder ? "text-primary" : "text-muted-foreground")}>
        {icon ?? (
          <Icon
            path={
              isOpen
                ? "M3.5 18.5V6.5A1.5 1.5 0 0 1 5 5h4l2.5 2.5H18A1.5 1.5 0 0 1 19.5 9v1.5M3.5 18.5l2.6-7a1.5 1.5 0 0 1 1.4-1h12.7a1 1 0 0 1 1 1.3l-2 6.2a1.5 1.5 0 0 1-1.4 1H4a.5.5 0 0 1-.5-.5Z"
                : isFolder
                  ? "M3.5 17.5v-11A1.5 1.5 0 0 1 5 5h4l2.5 2.5H19A1.5 1.5 0 0 1 20.5 9v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z"
                  : "M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5l-5-5Zm0 0v5h5"
            }
          />
        )}
      </span>
      {onRename ? (
        <RenameField name={name} onDone={onRename} />
      ) : (
        <span title={name} className="min-w-0 truncate">
          {name}
        </span>
      )}
      {note && <span className="ml-auto shrink-0 pl-2 text-xs font-normal text-muted-foreground">{note}</span>}
    </div>
  );
});

function RenameField({ name, onDone }: { name: string; onDone: (name: string) => void }) {
  const isDone = useRef(false);

  function finish(input: HTMLInputElement, value: string) {
    // Moving focus back also blurs the field, which would save a second time.
    if (isDone.current) return;
    isDone.current = true;
    onDone(value);
  }

  return (
    <input
      autoFocus
      defaultValue={name}
      aria-label={`New name for ${name}`}
      spellCheck={false}
      autoComplete="off"
      // The end of a file name, such as .pdf, stays out of the selection because people rarely change it.
      onFocus={({ target }) => target.setSelectionRange(0, name.lastIndexOf(".") > 0 ? name.lastIndexOf(".") : name.length)}
      onBlur={({ target }) => finish(target, target.value)}
      onKeyDown={(event) => {
        event.stopPropagation();
        if ((event.key !== "Enter" && event.key !== "Escape") || event.nativeEvent.isComposing) return;
        event.preventDefault();
        const input = event.currentTarget;
        const row = input.closest<HTMLElement>("[data-id]");
        finish(input, event.key === "Enter" ? input.value : name);
        row?.focus();
      }}
      // The border sits outside the text, so the name does not move.
      className="-mx-1.25 h-6 min-w-0 flex-1 cursor-text rounded-sm border bg-background px-1 text-base outline-ring select-text focus-visible:outline-2 focus-visible:-outline-offset-1 sm:text-sm"
    />
  );
}

/** When a folder opens or closes, the rows below move to their new place. Also keeps focus when the focused row is gone. */
function useMoveRows(tree: { current: HTMLDivElement | null }, rows: Row[], focusedRow: { current?: string }) {
  const before = useRef<string[]>([]);

  useBrowserLayoutEffect(() => {
    const old = before.current;
    const now = rows.map(({ item }) => item.id);
    before.current = now;
    const elements = [...(tree.current?.children ?? [])] as HTMLElement[];
    if (!elements.length || !old.length) return;
    if (focusedRow.current && !now.includes(focusedRow.current)) elements[Math.min(old.indexOf(focusedRow.current), now.length - 1)].focus();

    const change = now.length - old.length;
    const added = Math.max(change, 0);
    const start = now.findIndex((id, index) => id !== old[index]);
    const first = start < 0 ? now.length : start;
    // Only when rows came or went in one place. Anything else just shows.
    if (!change || now[first + added] !== old[first + added - change] || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const distance = change * elements[0].offsetHeight;
    const timing = { duration: 200, easing: "cubic-bezier(0.16,1,0.3,1)" };
    // Rows further down are off screen.
    for (const row of elements.slice(first, first + Math.min(added, 40))) row.animate({ opacity: [0, 1], translate: ["0 -0.5rem", "0 0"] }, timing);
    for (const row of elements.slice(first + added, first + added + 40)) row.animate({ translate: [`0 ${-distance}px`, "0 0"] }, timing);
  }, [rows, tree, focusedRow]);
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("motion-reduce:transition-none", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

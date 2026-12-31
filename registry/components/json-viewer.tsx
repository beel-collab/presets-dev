"use client";

import { type ComponentProps, type KeyboardEvent, memo, useEffect, useMemo, useRef, useState } from "react";
import { depthOfAll, findMatches, idOf, isGroup, listRows, type Path, type Row, writePath } from "@/components/presets/json-viewer-rows";
import { Marked, Value } from "@/components/presets/json-viewer-value";
import { cn } from "@/lib/utils";

// The last line fades where there is more below. Browsers without scroll-driven animations show no fade.
const css = `
@property --json-fade { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes json-fade { from { --json-fade: 3rem; } to { --json-fade: 0px; } }
@supports (animation-timeline: scroll()) {
  [data-slot=json-viewer] [role=tree] {
    mask-image: linear-gradient(to top, transparent, #000 var(--json-fade));
    animation: json-fade linear both;
    animation-timeline: scroll(self y);
    animation-range: calc(100% - 3rem) 100%;
  }
}`;

export interface JsonViewerProps extends Omit<ComponentProps<"div">, "children"> {
  /** What the data is, such as "Webhook event". It shows above the data. */
  label: string;
  /** The data itself, not text. Use JSON.parse for text. */
  data: unknown;
  /** How many levels are open at first. */
  defaultDepth?: number;
  /** Long lists show this many at a time. */
  pageSize?: number;
  locale?: string;
}

export function JsonViewer({ label, data, defaultDepth = 1, pageSize = 50, locale = "en-US", className, ...props }: JsonViewerProps) {
  const box = useRef<HTMLDivElement>(null);
  const focusNext = useRef(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [depth, setDepth] = useState(defaultDepth);
  const [pages, setPages] = useState<Record<string, number[]>>({});
  const [active, setActive] = useState<string>();
  const [query, setQuery] = useState("");
  const [matchAt, setMatchAt] = useState(0);
  const [copied, setCopied] = useState("");
  const [message, setMessage] = useState("");

  const rows = useMemo(() => listRows(data, { open, pages, defaultDepth: depth, pageSize }), [data, open, pages, depth, pageSize]);
  const matches = useMemo(() => findMatches(data, query), [data, query]);
  const match = matches.length ? idOf(matches[matchAt % matches.length]) : undefined;
  const tabStop = rows.some(({ id }) => id === active) ? active : rows[0]?.id;
  const element = (id: string) => box.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(""), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  // Brings the match into view inside the box. The page itself does not scroll.
  useEffect(() => {
    const row = match && box.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(match)}"]`);
    if (!row || !box.current) return;
    const [area, place] = [box.current.getBoundingClientRect(), row.getBoundingClientRect()];
    if (place.top < area.top || place.bottom > area.bottom) box.current.scrollTop += place.top - area.top - area.height / 3;
  }, [match]);

  useEffect(() => {
    if (!focusNext.current || !tabStop) return;
    focusNext.current = false;
    box.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(tabStop)}"]`)?.focus();
  }, [rows, tabStop]);

  /** Opens everything around a match, and the part of a long list it is in. */
  function reveal(path?: Path) {
    if (!path) return;
    const parents = path.map((_, depth) => path.slice(0, depth));
    setOpen((old) => ({ ...old, ...Object.fromEntries(parents.slice(1).map((parent) => [idOf(parent), true])) }));
    setPages((old) => {
      const next = { ...old };
      let value = data;
      for (const [depth, parent] of parents.entries()) {
        const keys = Object.keys(value as object);
        const page = Math.floor(keys.indexOf(String(path[depth])) / pageSize);
        const shown = next[idOf(parent)] ?? [0];
        if (!shown.includes(page)) next[idOf(parent)] = [...shown, page];
        value = (value as Record<string, unknown>)[path[depth]];
      }
      return next;
    });
  }
  function openTo(levels: number) {
    setOpen({});
    setDepth(levels);
  }
  function goTo(index: number) {
    const next = (index + matches.length) % matches.length;
    setMatchAt(next);
    reveal(matches[next]);
  }
  function search(text: string) {
    setQuery(text);
    setMatchAt(0);
    reveal(findMatches(data, text)[0]);
  }

  // These two only use the row they get and the newest state, so rows need no new drawing when they change.
  function activate(row: Row) {
    setActive(row.id);
    if (row.more) {
      const { parent, page, next } = row.more;
      setPages((old) => ({ ...old, [parent]: [...(old[parent] ?? [0]), page] }));
      setActive(next);
      focusNext.current = true;
    } else if (row.canOpen) setOpen((old) => ({ ...old, [row.id]: !row.isOpen }));
  }

  async function copy(id: string, text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setMessage(`Copied ${what}`);
    } catch {
      setMessage("The browser blocked copying.");
    }
  }
  const copyRow = (row: Row, part: "value" | "path") =>
    copy(
      `${row.id} ${part}`,
      part === "path" ? writePath(row.path) : typeof row.value === "string" ? row.value : (JSON.stringify(row.value, null, 2) ?? String(row.value)),
      part === "path" ? `the path ${writePath(row.path)}` : "the value",
    );

  function press(event: KeyboardEvent) {
    const index = rows.findIndex(({ id }) => id === (event.target as HTMLElement).dataset.id);
    const row = rows[index];
    if (!row) return;
    const focus = (row?: Row) => row && element(row.id)?.focus();
    const { key } = event;
    if ((event.metaKey || event.ctrlKey) && key === "c" && !row.more && getSelection()?.isCollapsed) copyRow(row, "value");
    else if (event.metaKey || event.ctrlKey || event.altKey) return;
    else if (key === "ArrowDown") focus(rows[index + 1]);
    else if (key === "ArrowUp") focus(rows[index - 1]);
    else if (key === "Home") focus(rows[0]);
    else if (key === "End") focus(rows[rows.length - 1]);
    else if (key === "Enter" || key === " ") activate(row);
    else if (key === "ArrowRight") {
      if (row.canOpen && !row.isOpen) activate(row);
      else if (row.isOpen && isGroup(row.value)) focus(rows[index + 1]);
    } else if (key === "ArrowLeft") {
      if (row.isOpen) activate(row);
      else focus(rows.find(({ id }) => id === idOf(row.path.slice(0, -1))));
    } else return;
    event.preventDefault();
  }

  return (
    <div
      data-slot="json-viewer"
      className={cn("@container relative flex max-h-128 w-full min-w-0 flex-col overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-card-foreground", className)}
      {...props}
    >
      <style href="presets-json-viewer" precedence="default">
        {css}
      </style>
      <div className="flex shrink-0 flex-wrap items-center gap-1 border-b p-2 ps-4">
        <p className="w-full truncate pe-2 pt-1 pb-1.5 text-sm font-semibold @lg:pt-0 @lg:w-auto @lg:flex-1 @lg:pb-0">{label}</p>
        <div className="flex h-8 min-w-0 flex-1 items-center rounded-md border border-input bg-background ps-2.5 pe-1 outline-ring focus-within:outline-2 @lg:me-1 @lg:max-w-72">
          <Icon path="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4.5 4.5" className="text-muted-foreground" />
          <input
            type="text"
            value={query}
            aria-label={`Search in ${label}`}
            placeholder="Search"
            spellCheck={false}
            autoComplete="off"
            onChange={(event) => search(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && matches.length) goTo(matchAt + (event.shiftKey ? -1 : 1));
              else if (event.key === "Escape" && query) {
                event.stopPropagation();
                search("");
              }
            }}
            className="h-full min-w-0 flex-1 bg-transparent px-2 text-base outline-none placeholder:text-muted-foreground sm:text-sm"
          />
          {query && (
            <>
              <span role="status" className="shrink-0 px-1 text-xs text-muted-foreground tabular-nums">
                {matches.length ? `${matchAt + 1} of ${matches.length}${matches.length === 1000 ? "+" : ""}` : "No matches"}
              </span>
              <IconButton label="Previous match" isSmall disabled={!matches.length} onClick={() => goTo(matchAt - 1)} path="m6 15 6-6 6 6" />
              <IconButton label="Next match" isSmall disabled={!matches.length} onClick={() => goTo(matchAt + 1)} path="m6 9 6 6 6-6" />
            </>
          )}
        </div>
        <IconButton label="Open all" onClick={() => openTo(depthOfAll(data, { pages, pageSize }))} path="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM8.5 12h7M12 8.5v7" />
        <IconButton label="Close all" onClick={() => openTo(0)} path="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM8.5 12h7" />
        <IconButton
          label={`Copy all of ${label}`}
          onClick={() => copy("all", JSON.stringify(data, null, 2) ?? "", "everything")}
          path={copied === "all" ? check : copyIcon}
        />
      </div>
      {rows.length ? (
        <div
          ref={box}
          role="tree"
          aria-label={label}
          dir="ltr"
          translate="no"
          onKeyDown={press}
          onFocus={(event) => {
            const id = (event.target as HTMLElement).dataset.id;
            if (id) setActive(id);
          }}
          className="min-h-0 scroll-pb-10 overflow-y-auto overscroll-contain p-2 font-mono text-xs leading-5"
        >
          {rows.map((row) => (
            <JsonRow
              key={row.id}
              row={row}
              query={query}
              locale={locale}
              isMatch={row.id === match}
              isTabStop={row.id === tabStop}
              copied={copied === `${row.id} value` ? "value" : copied === `${row.id} path` ? "path" : undefined}
              onUse={activate}
              onCopy={copyRow}
            />
          ))}
        </div>
      ) : (
        <p className="p-4 text-sm text-muted-foreground">Nothing in here.</p>
      )}
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  );
}

interface JsonRowProps {
  row: Row;
  query: string;
  locale: string;
  isMatch: boolean;
  isTabStop: boolean;
  copied?: "value" | "path";
  onUse: (row: Row) => void;
  onCopy: (row: Row, part: "value" | "path") => void;
}

const JsonRow = memo(
  function JsonRow({ row, query, locale, isMatch, isTabStop, copied, onUse, onCopy }: JsonRowProps) {
    const { path, value, canOpen, isOpen, more } = row;
    const name = String(path[path.length - 1] ?? "");
    const isLong = canOpen && typeof value === "string";
    return (
      <div
        role="treeitem"
        data-id={row.id}
        tabIndex={isTabStop ? 0 : -1}
        aria-level={row.level}
        aria-posinset={row.position}
        aria-setsize={row.siblings}
        aria-expanded={canOpen ? isOpen : undefined}
        aria-selected={false}
        onClick={() => getSelection()?.isCollapsed && onUse(row)}
        className={cn(
          "group relative flex min-h-8 items-start gap-1.5 rounded-sm py-1.5 pe-2 -outline-offset-2 outline-ring hover:bg-accent focus-visible:outline-2 pointer-coarse:min-h-10 pointer-coarse:py-2.5",
          (canOpen || more) && "cursor-pointer",
          isMatch && "bg-accent",
        )}
        style={{ paddingLeft: `${(row.level - 1) * 1.125 + 0.25}rem` }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-3 bg-[repeating-linear-gradient(to_right,var(--color-border)_0_1px,transparent_1px_1.125rem)]"
          style={{ width: `${(row.level - 1) * 1.125}rem` }}
        />
        <span className="grid h-5 w-4 shrink-0 place-items-center text-muted-foreground">
          {canOpen && <Icon path="m9 6 6 6-6 6" className={cn("size-3.5 transition-[rotate] duration-150 motion-reduce:transition-none", isOpen && "rotate-90")} />}
        </span>
        {more ? (
          <span className="font-sans text-muted-foreground group-hover:text-foreground">
            Show {more.count} more{more.hidden > more.count && ` of ${more.hidden.toLocaleString(locale)}`}
          </span>
        ) : (
          <>
            {path.length > 0 && (
              <span className={cn("max-w-1/2 shrink-0 truncate", row.isInList ? "text-muted-foreground tabular-nums" : "text-blue-ink")} title={name}>
                <Marked text={name} query={query} isCurrent={isMatch} />
                <span className="text-foreground/60">:</span>
              </span>
            )}
            <span
              className={cn(
                "min-w-0",
                isLong && isOpen ? "wrap-anywhere whitespace-pre-wrap" : "truncate",
                // In a narrow space, short values go on to the next line. There is no other way to read them on a phone.
                !canOpen && "@max-lg:wrap-anywhere @max-lg:whitespace-normal",
              )}
            >
              <Value name={name} value={value} isOpen={isOpen} query={query} isCurrent={isMatch} locale={locale} />
            </span>
            {/* They come up for the row under the pointer or with focus. */}
            <span
              className={cn(
                "absolute top-1 right-1 flex rounded-sm bg-accent font-sans opacity-0 group-hover:opacity-100 focus-within:opacity-100 group-focus:opacity-100 pointer-coarse:top-2",
                copied && "opacity-100",
              )}
              onClick={(event) => event.stopPropagation()}
            >
              <IconButton label={`Copy the value of ${name || "this"}`} isSmall tabIndex={isTabStop ? 0 : -1} onClick={() => onCopy(row, "value")} path={copied === "value" ? check : copyIcon} />
              {path.length > 0 && (
                <IconButton label={`Copy the path of ${name}`} isSmall tabIndex={isTabStop ? 0 : -1} onClick={() => onCopy(row, "path")} path={copied === "path" ? check : pathIcon} />
              )}
            </span>
          </>
        )}
      </div>
    );
  },
  (before, after) =>
    (["row", "query", "locale", "isMatch", "isTabStop", "copied"] as const).every((key) => before[key] === after[key]),
);

const check = "M20 6 9 17l-5-5";
const copyIcon = "M9 11a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2zM5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5";
const pathIcon = "M8 4 4.5 12 8 20M16 4l3.5 8L16 20M10.5 12h3";

interface IconButtonProps extends ComponentProps<"button"> {
  label: string;
  path: string;
  isSmall?: boolean;
}

function IconButton({ label, path, isSmall, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "grid shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground outline-ring transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-40",
        isSmall ? "size-6" : "size-8",
      )}
      {...props}
    >
      <Icon path={path} className={isSmall ? "size-3.5" : "size-4"} />
    </button>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

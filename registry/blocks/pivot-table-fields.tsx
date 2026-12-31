"use client";

import { type PointerEvent, useLayoutEffect, useRef, useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import type { PivotLayout } from "@/components/presets/pivot-table-math";
import { cn } from "@/lib/utils";

type Zone = keyof PivotLayout;
const zones: { id: Zone; title: string; look: string }[] = [
  { id: "rows", title: "Rows", look: "bg-blue-soft text-blue-ink" },
  { id: "columns", title: "Columns", look: "bg-purple-soft text-purple-ink" },
  { id: "values", title: "Values", look: "bg-green-soft text-green-ink" },
];

interface PivotFieldsProps {
  layout: PivotLayout;
  onLayoutChange: (layout: PivotLayout) => void;
  /** All names that can be rows or columns, and all values. */
  fields: string[];
  values: string[];
}

/** What goes where. Drag a name to another place, or use its menu. */
export function PivotFields({ layout, onLayoutChange, fields, values }: PivotFieldsProps) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ name: string; zone: Zone; x: number; y: number; moved: boolean }>(null);
  /** The browser also sends a click after a drag. */
  const skipClick = useRef(false);
  const [dragged, setDragged] = useState<string>();
  const [target, setTarget] = useState<{ zone: Zone; index: number }>();
  const [menu, setMenu] = useState<string>();
  /** What to do after the names moved: slide from where it was dropped, or give the keyboard a new place. */
  const after = useRef<{ name: string; from?: DOMRect; focus?: string }>(null);

  const chip = (name: string) => box.current?.querySelector<HTMLElement>(`[data-chip="${CSS.escape(name)}"]`);

  useLayoutEffect(() => {
    const next = after.current;
    after.current = null;
    if (!next) return;
    if (next.focus) {
      // The menu that was pressed is gone. It would take the focus with it.
      const timer = setTimeout(() => (chip(next.name) ?? box.current?.querySelector<HTMLElement>(`[data-add="${next.focus}"]`))?.focus());
      return () => clearTimeout(timer);
    }
    const element = chip(next.name);
    if (!element || !next.from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = element.getBoundingClientRect();
    element.animate([{ translate: `${next.from.left - to.left}px ${next.from.top - to.top}px` }, { translate: "0 0" }], { duration: 220, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  }, [layout]);

  function place(name: string, zone?: Zone, index = Infinity) {
    const next: PivotLayout = {
      rows: layout.rows.filter((other) => other !== name),
      columns: layout.columns.filter((other) => other !== name),
      values: layout.values.filter((other) => other !== name),
    };
    if (zone) next[zone].splice(Math.min(index, next[zone].length), 0, name);
    onLayoutChange(next);
  }

  function choose(name: string, from: Zone, zone?: Zone, index?: number) {
    after.current = { name, focus: from };
    place(name, zone, index);
  }

  /** The place under the pointer. Values can only be values, and all other names only rows or columns. */
  function find(event: PointerEvent, name: string, from: Zone) {
    for (const element of box.current?.querySelectorAll<HTMLElement>("[data-zone]") ?? []) {
      const zone = element.dataset.zone as Zone;
      const area = element.getBoundingClientRect();
      if ((zone === "values") !== (from === "values")) continue;
      if (event.clientX < area.left || event.clientX > area.right || event.clientY < area.top || event.clientY > area.bottom) continue;
      const others = [...element.querySelectorAll<HTMLElement>("[data-chip]")].filter((other) => other.dataset.chip !== name);
      const before = others.filter((other) => {
        const { left, right, top, bottom } = other.getBoundingClientRect();
        return event.clientY > bottom || (event.clientY > top && event.clientX > (left + right) / 2);
      });
      return { zone, index: before.length };
    }
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const now = drag.current;
    if (!now) return;
    const [x, y] = [event.clientX - now.x, event.clientY - now.y];
    if (!now.moved) {
      if (Math.hypot(x, y) < 4) return;
      now.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragged(now.name);
      setMenu(undefined);
    }
    event.currentTarget.style.translate = `${x}px ${y}px`;
    const next = find(event, now.name, now.zone);
    setTarget((old) => (old?.zone === next?.zone && old?.index === next?.index ? old : next));
  }

  function drop(event: PointerEvent<HTMLButtonElement>) {
    const now = drag.current;
    drag.current = null;
    if (!now?.moved) return;
    skipClick.current = true;
    setTimeout(() => (skipClick.current = false));
    const goal = event.type === "pointercancel" ? undefined : find(event, now.name, now.zone);
    after.current = { name: now.name, from: event.currentTarget.getBoundingClientRect() };
    event.currentTarget.style.translate = "";
    setDragged(undefined);
    setTarget(undefined);
    place(now.name, goal?.zone ?? now.zone, goal ? goal.index : layout[now.zone].indexOf(now.name));
  }

  const line = "before:absolute before:inset-y-0 before:-left-[5px] before:w-0.5 before:rounded-full before:bg-foreground";
  return (
    <div ref={box} className="grid border-t @2xl:grid-cols-[1.2fr_1fr_1fr]">
      {zones.map(({ id: zone, title, look }) => {
        const isValues = zone === "values";
        const unused = (isValues ? values : fields).filter((name) => ![...layout.rows, ...layout.columns, ...layout.values].includes(name));
        const shown = layout[zone].filter((name) => name !== dragged);
        const canDrop = dragged !== undefined && values.includes(dragged) === isValues;
        return (
          <div
            key={zone}
            data-zone={zone}
            role="group"
            aria-label={title}
            className={cn(
              "flex min-h-12 items-start gap-2 border-b @lg:gap-3 px-4 py-2 transition-colors @lg:px-5 @2xl:flex-col @2xl:gap-2 @2xl:border-r @2xl:pt-3 @2xl:pb-3 @2xl:last:border-r-0",
              target?.zone === zone && "bg-accent",
              dragged !== undefined && !canDrop && "opacity-50",
            )}
          >
            <span className="w-14 shrink-0 text-xs leading-8 font-medium @lg:w-16 text-muted-foreground @2xl:leading-4">{title}</span>
            <div className="flex min-w-0 flex-wrap gap-1.5 @lg:gap-2">
              {layout[zone].map((name) => {
                const index = layout[zone].indexOf(name);
                const other = zone === "rows" ? "columns" : "rows";
                return (
                  <DropdownMenu
                    key={name}
                    open={menu === name}
                    // A press may be the start of a drag, so the button decides itself when a click opens the menu.
                    onOpenChange={(open, { reason }) => reason !== "trigger-press" && setMenu(open ? name : undefined)}
                  >
                    <DropdownMenuTrigger
                      data-chip={name}
                      onPointerDown={(event) => {
                        skipClick.current = false;
                        if (event.button === 0) drag.current = { name, zone, x: event.clientX, y: event.clientY, moved: false };
                      }}
                      onPointerMove={move}
                      onPointerUp={drop}
                      onPointerCancel={drop}
                      onClick={() => {
                        if (!skipClick.current) setMenu(menu === name ? undefined : name);
                        skipClick.current = false;
                      }}
                      className={cn(
                        "relative flex h-8 max-w-full touch-none items-center gap-1.5 rounded-full pr-2 pl-3 text-sm font-medium outline-ring transition-shadow select-none hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 data-popup-open:shadow-md",
                        look,
                        dragged === name ? "z-20 cursor-grabbing shadow-lg" : "cursor-grab",
                        target?.zone === zone && shown[target.index] === name && line,
                      )}
                    >
                      <span className="truncate">{name}</span>
                      <Icon path="m6 9 6 6 6-6" className="size-3.5" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {index > 0 && <DropdownMenuItem onClick={() => choose(name, zone, zone, index - 1)}>{zone === "rows" ? "Make it the outer group" : "Move it forward"}</DropdownMenuItem>}
                      {index < layout[zone].length - 1 && <DropdownMenuItem onClick={() => choose(name, zone, zone, index + 1)}>{zone === "rows" ? "Make it the inner group" : "Move it back"}</DropdownMenuItem>}
                      {!isValues && <DropdownMenuItem onClick={() => choose(name, zone, other)}>Move to {other}</DropdownMenuItem>}
                      {(!isValues || layout.values.length > 1) && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => choose(name, zone)}>Remove</DropdownMenuItem>
                        </>
                      )}
                      {isValues && layout.values.length === 1 && unused.map((next) => (
                        <DropdownMenuItem
                          key={next}
                          onClick={() => {
                            after.current = { name: next, focus: zone };
                            onLayoutChange({ ...layout, values: [next] });
                          }}
                        >
                          Show {next.toLowerCase()} instead
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              })}
              {unused.length > 0 ? (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    data-add={zone}
                    aria-label={`Add to ${title.toLowerCase()}`}
                    className={cn(
                      "relative grid size-8 cursor-pointer place-items-center rounded-full bg-muted text-muted-foreground outline-ring hover:bg-accent hover:text-foreground focus-visible:outline-2 data-popup-open:bg-accent",
                      target?.zone === zone && target.index >= shown.length && line,
                    )}
                  >
                    <Icon path="M12 5v14M5 12h14" className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {unused.map((name) => (
                      <DropdownMenuItem key={name} onClick={() => choose(name, zone, zone)}>
                        {name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                target?.zone === zone && target.index >= shown.length && <span className={cn("relative h-8", line)} />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

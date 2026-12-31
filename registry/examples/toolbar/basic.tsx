"use client";

import { useState } from "react";
import { Toolbar, type ToolGroup } from "@/components/presets/toolbar";
import { cn } from "@/lib/utils";
import { icons } from "@/registry/examples/toolbar/icons";

const colors = { Yellow: "bg-[color-mix(in_oklab,var(--warning)_30%,var(--yellow-soft))] text-foreground", Blue: "bg-blue-soft text-blue-ink", Green: "bg-green-soft text-green-ink", Pink: "bg-pink-soft text-pink-ink" };
type Color = keyof typeof colors;
interface Note {
  id: number;
  text: string;
  color: Color;
  /** The place on the board, in percent. */
  x: number;
  y: number;
}

// Sample notes. Replace them with what is on your board.
const first: Note[] = [
  { id: 1, text: "Start with dark mode?", color: "Yellow", x: 24, y: 26 },
  { id: 2, text: "Ask Owen about the rate limit", color: "Blue", x: 52, y: 57 },
  { id: 3, text: "New icons for agents", color: "Pink", x: 79, y: 26 },
];

const free = [{ x: 24, y: 62 }, { x: 80, y: 62 }, { x: 52, y: 22 }, { x: 90, y: 42 }];

export default function ToolbarBasic() {
  const [history, setHistory] = useState({ past: [] as Note[][], notes: first, future: [] as Note[][] });
  const [chosen, setChosen] = useState<number | null>(2);
  const [zoom, setZoom] = useState(100);
  const [grid, setGrid] = useState(true);
  const { past, notes, future } = history;
  const note = notes.find(({ id }) => id === chosen);

  const change = (next: Note[]) => setHistory({ past: [...past, notes], notes: next, future: [] });
  function add(from?: Note) {
    const id = Math.max(0, ...notes.map((one) => one.id)) + 1;
    change([...notes, from ? { ...from, id, x: Math.min(from.x + 5, 85), y: Math.min(from.y + 9, 66) } : { id, text: "New note", color: "Green", ...free[id % free.length] }]);
    setChosen(id);
  }

  const groups: ToolGroup[] = [
    {
      label: "History",
      tools: [
        { id: "undo", label: "Undo", icon: icons.undo, disabled: !past.length, onSelect: () => setHistory({ past: past.slice(0, -1), notes: past.at(-1)!, future: [notes, ...future] }) },
        { id: "redo", label: "Redo", icon: icons.redo, disabled: !future.length, onSelect: () => setHistory({ past: [...past, notes], notes: future[0], future: future.slice(1) }) },
      ],
    },
    {
      label: "Notes",
      tools: [
        { id: "add", label: "Add note", icon: icons.note, showLabel: true, keep: true, onSelect: () => add() },
        { id: "copy", label: "Copy", icon: icons.copy, disabled: !note, onSelect: () => note && add(note) },
        {
          id: "color",
          label: "Color",
          icon: icons.color,
          disabled: !note,
          options: (Object.keys(colors) as Color[]).map((color) => ({
            label: color,
            icon: <span className={cn("size-4 rounded-full border border-current/30", colors[color])} />,
            active: note?.color === color,
            onSelect: () => change(notes.map((one) => (one === note ? { ...one, color } : one))),
          })),
        },
        { id: "remove", label: "Delete", icon: icons.remove, disabled: !note, onSelect: () => change(notes.filter((one) => one !== note)) },
      ],
    },
    {
      label: "Board",
      tools: [
        { id: "tidy", label: "Tidy up", icon: icons.tidy, disabled: !notes.length, onSelect: () => change(notes.map((one, index) => ({ ...one, x: 21 + (index % 4) * 19.5, y: 26 + (Math.floor(index / 4) % 2) * 34 }))) },
        { id: "grid", label: "Dots", icon: icons.grid, active: grid, onSelect: () => setGrid(!grid) },
      ],
    },
    { label: "Zoom", tools: [{ id: "zoom", label: "Zoom", value: `${zoom}%`, icon: icons.zoom, options: [75, 100, 125].map((size) => ({ label: `${size}%`, active: size === zoom, onSelect: () => setZoom(size) })) }] },
  ];

  return (
    <div className="relative h-96 w-full max-w-3xl overflow-hidden rounded-2xl border bg-muted">
      <div
        className={cn("absolute inset-0 transition-transform duration-200 motion-reduce:transition-none", grid && "bg-[radial-gradient(var(--input)_1px,transparent_1px)] [background-size:20px_20px]")}
        style={{ transform: `scale(${zoom / 100})` }}
      >
        {notes.map(({ id, text, color, x, y }) => (
          <button
            key={id}
            type="button"
            aria-pressed={chosen === id}
            onClick={() => setChosen(chosen === id ? null : id)}
            style={{ left: `${x}%`, top: `${y}%` }}
            className={cn(
              "absolute grid size-32 -translate-1/2 cursor-pointer place-items-center rounded-lg p-3 text-center leading-5 font-medium text-balance shadow-sm outline-offset-2 outline-ring transition-[left,top,background-color] duration-300 focus-visible:outline-2 aria-pressed:outline-2 motion-reduce:transition-none max-sm:size-24 max-sm:p-2 max-sm:text-sm",
              colors[color],
            )}
          >
            {text}
          </button>
        ))}
      </div>
      <div className="absolute inset-x-4 bottom-4">
        <Toolbar aria-label="Board tools" groups={groups} />
      </div>
    </div>
  );
}

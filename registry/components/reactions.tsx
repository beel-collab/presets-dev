"use client";

import { type ComponentProps, useImperativeHandle, useRef, useState } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { EmojiPicker, type PickedEmoji } from "@/components/presets/emoji-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/presets/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/presets/tooltip";
import { cn } from "@/lib/utils";

export interface Reaction extends PickedEmoji {
  /** How many people chose it, with you. */
  count: number;
  /** You chose it too. */
  mine?: boolean;
  /** Names of other people, for the hint. A few are enough. */
  people?: string[];
}

export interface ReactionsProps extends Omit<ComponentProps<"div">, "children" | "defaultValue"> {
  /** In the order they first came. */
  value?: Reaction[];
  defaultValue?: Reaction[];
  /** Called with the new list, and with what people just added or took away. */
  onValueChange?: (value: Reaction[], change: PickedEmoji & { added: boolean }) => void;
  /** The emoji to choose from first. The button at the end opens all of them. */
  quick?: PickedEmoji[];
}

const usual: PickedEmoji[] = [
  { emoji: "👍", name: "thumbs up" },
  { emoji: "❤️", name: "red heart" },
  { emoji: "😂", name: "face with tears of joy" },
  { emoji: "🎉", name: "party popper" },
  { emoji: "👀", name: "eyes" },
  { emoji: "🙏", name: "folded hands" },
];

/** "Lena Hoff, Owen Adams, you and 3 others" */
function names({ people = [], mine, count }: Reaction) {
  const shown = [...people.slice(0, mine ? 4 : 5), ...(mine ? ["you"] : [])];
  const others = count - shown.length;
  if (!shown.length) return `${count} ${count === 1 ? "person" : "people"}`;
  if (others > 0) shown.push(`${others} ${others === 1 ? "other" : "others"}`);
  const text = shown.length > 1 ? `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}` : shown[0];
  return text[0].toUpperCase() + text.slice(1);
}

const chip =
  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-transparent bg-secondary px-2.5 text-sm text-muted-foreground outline-ring transition-[color,background-color,border-color,scale,opacity] select-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100";

export function Reactions({ value: controlled, defaultValue = [], onValueChange, quick = usual, className, ref, ...props }: ReactionsProps) {
  const [inner, setInner] = useState(defaultValue);
  const value = controlled ?? inner;
  // Taking your own back leaves the empty chip in place until you move away. So a second press puts it back.
  const [kept, setKept] = useState<(PickedEmoji & { place: number })[]>([]);
  const [open, setOpen] = useState(false);
  const [showsAll, setShowsAll] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => row.current!, []);
  const addButton = useRef<HTMLButtonElement>(null);

  // A kept chip stays where it was.
  const chips = [...value];
  for (const { place, emoji, name } of kept) if (!value.some((one) => one.emoji === emoji)) chips.splice(place, 0, { emoji, name, count: 0 });

  function toggle({ emoji, name }: PickedEmoji) {
    const old = value.find((one) => one.emoji === emoji);
    const added = !old?.mine;
    let next: Reaction[];
    if (!old) {
      const place = kept.find((one) => one.emoji === emoji)?.place ?? value.length;
      next = value.toSpliced(place, 0, { emoji, name, count: 1, mine: true });
    } else {
      const count = old.count + (added ? 1 : -1);
      next = value.map((one) => (one === old ? { ...one, count, mine: added } : one)).filter((one) => one.count > 0);
      if (!count) setKept([...kept.filter((one) => one.emoji !== emoji), { emoji, name, place: value.indexOf(old) }]);
    }
    setInner(next);
    onValueChange?.(next, { emoji, name, added });
  }

  function choose(picked: PickedEmoji) {
    setOpen(false);
    if (!value.find(({ emoji }) => emoji === picked.emoji)?.mine) toggle(picked);
  }

  function tidy() {
    if (!kept.length) return;
    // The focus moves on before its chip goes away.
    if (row.current?.contains(document.activeElement) && document.activeElement?.hasAttribute("data-empty")) addButton.current?.focus({ preventScroll: true });
    setKept([]);
  }

  return (
    <div
      ref={row}
      data-slot="reactions"
      role="group"
      aria-label="Reactions"
      onPointerLeave={(event) => event.pointerType === "mouse" && tidy()}
      onBlur={() => requestAnimationFrame(tidy)}
      className={cn("flex flex-wrap items-center gap-1.5", className)}
      {...props}
    >
      {chips.map((reaction) => (
        <Tooltip key={reaction.emoji}>
          <TooltipTrigger
            render={<button type="button" />}
            closeOnClick={false}
            aria-pressed={Boolean(reaction.mine)}
            data-empty={reaction.count ? undefined : ""}
            onClick={() => toggle(reaction)}
            className={cn(
              chip,
              "tabular-nums starting:scale-75 starting:opacity-0 data-empty:border-dashed data-empty:border-muted-foreground/60 data-empty:bg-transparent",
              reaction.mine && "border-primary bg-chosen font-medium text-chosen-ink hover:text-chosen-ink",
            )}
          >
            <span aria-hidden="true" className="text-base leading-none">
              {reaction.emoji}
            </span>
            <span className="sr-only">{reaction.name}, </span>
            <AnimatedCounter value={reaction.count} format={{ notation: "compact" }} />
          </TooltipTrigger>
          <TooltipContent>{reaction.count ? names(reaction) : "Press again to put it back"}</TooltipContent>
        </Tooltip>
      ))}

      <Popover open={open} onOpenChange={setOpen} onOpenChangeComplete={(isOpen) => !isOpen && setShowsAll(false)}>
        <PopoverTrigger render={<button ref={addButton} type="button" />} aria-label="Add a reaction" className={cn(chip, "px-2 data-popup-open:text-foreground")}>
          <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.5 11.5a8.7 8.7 0 1 1-8-8M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01M19 2.5v6M16 5.5h6" />
          </svg>
        </PopoverTrigger>
        <PopoverContent side="top" align="start" aria-label="Add a reaction" initialFocus={showsAll ? false : undefined} finalFocus={addButton} className="w-auto overflow-hidden p-0">
          {showsAll ? (
            <EmojiPicker autoFocus onPick={choose} />
          ) : (
            <div className="flex p-1">
              {quick.map((one) => (
                <button
                  key={one.emoji}
                  type="button"
                  aria-label={one.name}
                  onClick={() => choose(one)}
                  className="grid size-10 cursor-pointer place-items-center rounded-(--radius-button) text-xl leading-none outline-ring transition-[background-color,scale] select-none hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 active:scale-90 motion-reduce:transition-none"
                >
                  {one.emoji}
                </button>
              ))}
              <button
                type="button"
                aria-label="All emoji"
                onClick={() => setShowsAll(true)}
                className="grid size-10 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2"
              >
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 12h.01M12 12h.01M18 12h.01" />
                </svg>
              </button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}

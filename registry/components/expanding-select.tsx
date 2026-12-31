"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import { type CSSProperties, type ReactNode, type Ref, useRef } from "react";
import { Select, SelectItem } from "@/components/presets/select";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface ExpandingSelectOption<Value extends string = string> {
  value: Value;
  /** One to three words. */
  label: string;
  /** A small icon or an avatar, 18px. */
  icon?: ReactNode;
  disabled?: boolean;
}

export interface ExpandingSelectProps<Value extends string = string> {
  /** Two to about eight choices. */
  options: readonly ExpandingSelectOption<Value>[];
  /** What people choose, such as "Status". Only screen readers hear it. In a Field, FieldLabel does this. */
  "aria-label"?: string;
  value?: Value;
  /** The first option when left out. */
  defaultValue?: Value;
  onValueChange?: (value: Value) => void;
  /** The side of the pill that stays in place. Use "end" at the right edge of a card. */
  align?: "start" | "end";
  /** The form field name. A Field's name works too. */
  name?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

const PILL = 32;
const ROW = 36;
/** From the edge of the list to its first row. */
const EDGE = 5;

/** A pill with the current choice. It grows into its own list, and the chosen row shrinks back into the pill. */
export function ExpandingSelect<Value extends string>({
  options,
  value,
  defaultValue = options[0]?.value,
  onValueChange,
  align = "start",
  id,
  className,
  "aria-label": label,
  ref,
  ...props
}: ExpandingSelectProps<Value>) {
  const [now, setInnerValue, pill] = useFormValue<Value | undefined, HTMLButtonElement>(value, defaultValue, ref);
  const index = Math.max(
    options.findIndex((option) => option.value === now),
    0,
  );
  const chosen = options[index];
  const popup = useRef<HTMLDivElement>(null);

  const rowTop = (row: number) => EDGE + row * ROW + (ROW - PILL) / 2;

  /** Puts the first row on the pill, or as near as the window allows. So the list never covers what stands above. */
  function place(height: number) {
    const box = pill.current?.getBoundingClientRect();
    if (!box) return 0;
    const top = Math.max(Math.min(box.top - rowTop(0), window.innerHeight - 8 - height), 8);
    popup.current?.style.setProperty("--pill", `${box.top - top}px`);
    return top - box.bottom;
  }

  return (
    <Select
      {...props}
      items={options as ExpandingSelectOption<Value>[]}
      value={now}
      onValueChange={(next) => {
        if (next === null) return;
        setInnerValue(next);
        onValueChange?.(next);
      }}
    >
      <BaseSelect.Trigger
        ref={pill}
        id={id}
        aria-label={label}
        data-slot="expanding-select"
        className={cn(
          "inline-flex h-8 max-w-full min-w-0 shrink-0 cursor-pointer items-center gap-2 rounded-full border bg-popover shadow-xs ps-3.5 pe-2.5 text-sm text-popover-foreground outline-ring transition-colors select-none",
          "hover:not-data-disabled:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 data-disabled:cursor-not-allowed data-disabled:opacity-50 relative pointer-coarse:before:absolute pointer-coarse:before:-inset-1.5",
          className,
        )}
      >
        {chosen?.icon && (
          <span aria-hidden="true" className="shrink-0 text-muted-foreground [&_svg]:size-4.5">
            {chosen.icon}
          </span>
        )}
        <span className="truncate">{chosen?.label}</span>
        <BaseSelect.Icon className="shrink-0 text-muted-foreground">
          <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          align={align}
          sideOffset={({ positioner }) => place(positioner.height)}
          collisionAvoidance={{ side: "none", align: "shift" }}
          collisionPadding={8}
          alignItemWithTrigger={false}
          className="z-50 outline-hidden"
        >
          <BaseSelect.Popup
            ref={popup}
            // Closed, only the chosen row can be seen, as large as the pill and right on it.
            style={
              {
                "--row": `${rowTop(index)}px`,
                "--rest": "calc(100% - var(--anchor-width))",
                "--closed": `inset(var(--row) ${align === "end" ? "0px" : "var(--rest)"} calc(100% - var(--row) - ${PILL}px) ${align === "end" ? "var(--rest)" : "0px"} round 16px)`,
              } as CSSProperties
            }
            className={cn(
              "group/list max-h-(--available-height) min-w-[calc(var(--anchor-width)+1.25rem)] max-w-[calc(100vw-1rem)] overflow-y-auto rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground outline-hidden",
              "transition-[clip-path,translate] duration-220 ease-[cubic-bezier(0.3,1,0.4,1)] [clip-path:inset(-32px_round_16px)] motion-reduce:transition-none",
              "data-starting-style:translate-y-[calc(var(--pill)-var(--row))] data-starting-style:[clip-path:var(--closed)]",
              "data-ending-style:translate-y-[calc(var(--pill)-var(--row))] data-ending-style:[clip-path:var(--closed)]",
            )}
          >
            <div
              className={cn(
                "p-1 transition-transform duration-220 ease-[cubic-bezier(0.3,1,0.4,1)] motion-reduce:transition-none",
                // At the end side the pill starts further right than the list, so the names move along.
                align === "end" && "group-data-ending-style/list:translate-x-[calc(100%-var(--anchor-width))] group-data-starting-style/list:translate-x-[calc(100%-var(--anchor-width))]",
              )}
            >
              {options.map(({ value, label, icon, disabled }) => (
                <SelectItem key={value} value={value} icon={icon} disabled={disabled} className="h-8 gap-2 px-2.5 text-sm pointer-coarse:min-h-9">
                  {label}
                </SelectItem>
              ))}
            </div>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </Select>
  );
}

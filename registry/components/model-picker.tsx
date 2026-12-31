"use client";

import { Combobox } from "@base-ui/react/combobox";
import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { Button, type ButtonProps } from "@/components/presets/button";
import { Popover, PopoverContent, type PopoverContentProps, PopoverTrigger } from "@/components/presets/popover";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { cn } from "@/lib/utils";

export interface ModelOption {
  value: string;
  name: string;
  /** The logo of the company that makes it. */
  icon?: ReactNode;
  /** What it is good at, in a few words. */
  goodAt: string;
  /** Three is the fastest. The columns only show when a model has a speed or a price. */
  speed?: 1 | 2 | 3;
  /** Three costs the most. */
  price?: 1 | 2 | 3;
  /** How hard it can think, from little to much. Leave it out when people cannot choose. */
  efforts?: { value: string; label: string }[];
  /** Why people cannot pick it now, such as "Needs the Team plan". */
  disabledReason?: string;
}

export interface ModelChoice {
  model: string;
  effort?: string;
}

export interface ModelPickerProps extends Omit<ButtonProps, "value" | "defaultValue" | "children">, Pick<PopoverContentProps, "side" | "align"> {
  models: ModelOption[];
  value?: ModelChoice;
  defaultValue?: ModelChoice;
  /** Called with the model and the effort, whichever of them changed. */
  onValueChange?: (value: ModelChoice) => void;
  /** A search field shows from this many models on. */
  searchFrom?: number;
}

const speeds = ["", "slow", "medium speed", "fast"];
const prices = ["", "low price", "medium price", "high price"];

/** Keeps the effort when the model has it. Otherwise it takes the one in the middle. */
function fit(model: ModelOption | undefined, effort: string | undefined) {
  const efforts = model?.efforts ?? [];
  return efforts.find(({ value }) => value === effort) ?? efforts[Math.floor((efforts.length - 1) / 2)];
}

export function ModelPicker({
  models,
  value,
  defaultValue,
  onValueChange,
  searchFrom = 8,
  side = "bottom",
  align = "start",
  className,
  ...props
}: ModelPickerProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [ownValue, setOwnValue] = useState(defaultValue);
  // The effort people chose last. It comes back after a visit to a model without efforts.
  const [wanted, setWanted] = useState<string>();
  const choice = value ?? ownValue;
  const model = models.find((option) => option.value === choice?.model) ?? models[0];
  const effort = fit(model, choice?.effort);
  const canSearch = models.length >= searchFrom;
  const hasMarks = models.some(({ speed, price }) => speed || price);

  function change(next: ModelOption, nextEffort: string | undefined) {
    const result = { model: next.value, effort: fit(next, nextEffort)?.value };
    setOwnValue(result);
    onValueChange?.(result);
  }

  function changeEffort(next: string) {
    setWanted(next);
    change(model, next);
  }

  // Up and down choose the model. Left and right choose the effort, as long as there is no text to move through.
  function onKeyDown(event: KeyboardEvent) {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by || search || !model.efforts || !effort) return;
    event.preventDefault();
    const next = model.efforts[model.efforts.indexOf(effort) + (getComputedStyle(event.currentTarget).direction === "rtl" ? -by : by)];
    if (next) changeEffort(next.value);
  }

  if (!model) return null;
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setSearch("");
      }}
    >
      <PopoverTrigger
        ref={trigger}
        render={<Button variant="ghost" size="sm" {...props} />}
        data-slot="model-picker"
        className={cn("max-w-full min-w-0 shrink gap-1.5 px-2 *:first:min-w-0 *:first:gap-1.5 data-popup-open:bg-accent", className)}
      >
        <span className="sr-only">Model: </span>
        {model.icon && <Logo>{model.icon}</Logo>}
        <span className="truncate">{model.name}</span>
        {effort && (
          <>
            <span className="sr-only">, effort: </span>
            <span className="shrink-0 font-normal text-muted-foreground">{effort.label}</span>
          </>
        )}
        <svg className="size-3.5! text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        // On a phone it is as wide as the row the button stands in, so it does not stick out of the box around it.
        anchor={() => (innerWidth < 640 ? trigger.current?.parentElement : trigger.current) ?? null}
        aria-label="Choose a model"
        // The button often stands in a box. With this space the list starts clearly below the edge of that box.
        className="my-2 flex max-h-[calc(var(--available-height)-1rem)] w-80 max-sm:w-[max(18rem,var(--anchor-width))] flex-col overflow-hidden rounded-lg p-0 data-[marks=true]:w-96"
        data-marks={hasMarks}
      >
        <Combobox.Root
          inline
          open
          autoHighlight
          items={models}
          value={model}
          onValueChange={(next) => {
            if (!next) return;
            change(next, wanted ?? effort?.value);
            setOpen(false);
          }}
          inputValue={search}
          onInputValueChange={(text, { reason }) => {
            if (reason === "input-change" || reason === "input-clear") setSearch(text);
          }}
          itemToStringLabel={(option) => option.name}
          filter={canSearch ? (option, query) => `${option.name} ${option.goodAt}`.toLowerCase().includes(query.trim().toLowerCase()) : null}
        >
          <Combobox.Input
            aria-label="Search models"
            placeholder="Search models"
            onKeyDown={onKeyDown}
            // Short lists have no search field, but the arrow keys still need a place to land. It opens no keyboard on phones.
            readOnly={!canSearch}
            inputMode={canSearch ? undefined : "none"}
            className={canSearch ? "h-9 w-full shrink-0 border-b bg-transparent px-3.5 text-base outline-none placeholder:text-muted-foreground sm:text-sm" : "sr-only"}
          />
          {hasMarks && (
            <div aria-hidden="true" className="flex shrink-0 justify-end gap-3 pt-2.5 pr-10 pb-0.5 text-xs text-muted-foreground">
              <span className="w-10">Speed</span>
              <span className="w-10">Price</span>
            </div>
          )}
          {/* The height stays the same while people search, so the box does not jump to the other side of the button. */}
          <div className={cn("flex min-h-0 flex-col", canSearch && "h-80")}>
            <Combobox.Empty className="px-3.5 pb-3 text-muted-foreground empty:p-0">No model matches.</Combobox.Empty>
            <Combobox.List className="min-h-0 flex-1 scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-hidden data-empty:p-0">
              {(option: ModelOption) => (
                <Combobox.Item
                  key={option.value}
                  value={option}
                  disabled={Boolean(option.disabledReason)}
                  className="group flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 outline-hidden select-none data-disabled:cursor-not-allowed data-highlighted:bg-accent"
                >
                  {option.icon && <Logo className="size-5 group-data-disabled:opacity-50">{option.icon}</Logo>}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium group-data-disabled:text-muted-foreground">{option.name}</span>
                    <span className="block text-xs text-pretty text-muted-foreground">{option.disabledReason ?? option.goodAt}</span>
                  </span>
                  {hasMarks && <Marks {...option} />}
                  <Combobox.ItemIndicator keepMounted className="shrink-0 data-[selected]:visible not-data-selected:invisible">
                    <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
          </div>
        </Combobox.Root>
        {model.efforts && effort && (
          <div className="flex shrink-0 items-center justify-between gap-4 border-t py-2 pr-2 pl-3.5">
            <span className="text-muted-foreground">Effort</span>
            <SegmentedControl
              aria-label="Effort"
              options={model.efforts}
              value={effort.value}
              onValueChange={changeEffort}
              className="h-8 text-xs"
            />
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

function Logo({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span aria-hidden="true" className={cn("grid size-4 shrink-0 place-items-center [&_svg]:size-full", className)}>
      {children}
    </span>
  );
}

/** Speed as bars and price as dollar signs, and both in words for screen readers. */
function Marks({ speed, price }: Pick<ModelOption, "speed" | "price">) {
  return (
    <>
      <span className="sr-only">
        {speed && `, ${speeds[speed]}`}
        {price && `, ${prices[price]}`}
      </span>
      <span aria-hidden="true" className="flex w-10 shrink-0 gap-0.5 group-data-disabled:opacity-50">
        {speed && [1, 2, 3].map((step) => <span key={step} className={cn("h-1 w-3 rounded-full", step <= speed ? "bg-primary" : "bg-foreground/15")} />)}
      </span>
      <span aria-hidden="true" className="w-10 shrink-0 text-xs font-medium tracking-wider group-data-disabled:opacity-50">
        {price && (
          <>
            {"$".repeat(price)}
            <span className="opacity-25">{"$".repeat(3 - price)}</span>
          </>
        )}
      </span>
    </>
  );
}

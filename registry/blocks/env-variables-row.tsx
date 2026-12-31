"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { useRef } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { type Environment, ValueFields, type Values } from "@/components/presets/env-variables-editor";
import { changedIn, type VariableChange } from "@/components/presets/env-variables-review";
import { cn } from "@/lib/utils";

interface VariableRowProps {
  change: VariableChange;
  environments: Environment[];
  onChange: (values: Values) => void;
  onRemove: () => void;
  /** Goes back to the saved values. */
  onUndo: () => void;
  /** The whole row is about to go away, and the focus with it. */
  onGone: () => void;
}

const bar = "relative before:absolute before:inset-y-0 before:left-0 before:w-1 before:origin-top before:bg-primary before:transition-transform before:duration-300 before:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:before:transition-none";

export function VariableRow({ change, environments, onChange, onRemove, onUndo, onGone }: VariableRowProps) {
  const { name, before, after } = change;
  const row = useRef<HTMLDivElement>(null);
  const changed = changedIn(change, environments).map(({ id }) => id);
  const missing = environments.filter(({ id }) => after?.[id] === undefined).map((one) => one.name);

  /** The pressed button goes away. The first button of the row takes over. */
  const focusRow = () => requestAnimationFrame(() => row.current?.querySelector("button")?.focus());

  if (!after) {
    return (
      <div ref={row} className={cn(bar, "flex min-h-11 items-center gap-4 px-4 py-2 @lg:px-5")}>
        <p className="min-w-0 flex-1 text-sm text-muted-foreground">
          <span className="font-mono text-xs wrap-anywhere line-through">{name}</span> goes away when you save.
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            onUndo();
            focusRow();
          }}
        >
          Keep it
        </Button>
      </div>
    );
  }

  return (
    <Collapsible.Root ref={row} className={cn(bar, changed.length === 0 && "before:scale-y-0")}>
      <Collapsible.Trigger className="group grid min-h-12 w-full cursor-pointer grid-cols-[minmax(0,1fr)_1rem] items-center gap-x-4 px-4 py-2.5 text-left text-xs -outline-offset-2 outline-ring transition-colors hover:bg-accent/50 focus-visible:outline-2 @lg:px-5 @2xl:grid-cols-(--columns)">
        <span className="min-w-0">
          <span title={name} className="block truncate font-mono text-xs leading-5 font-medium">
            {name}
            {changed.length > 0 && <span className="sr-only">, {before ? "changed" : "new"}</span>}
          </span>
          {/* On a phone, a sentence says what the columns say. */}
          <span className="block text-muted-foreground @2xl:sr-only">{missing.length ? <Badge variant="yellow" className="mt-1">Not set in {missing.join(" and ")}</Badge> : "Set everywhere"}</span>
        </span>
        {environments.map(({ id }) => (
          <Cell key={id} value={after[id]} changed={changed.includes(id)} />
        ))}
        <svg viewBox="0 0 24 24" className="size-4 text-muted-foreground transition-transform duration-200 group-data-panel-open:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </Collapsible.Trigger>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
        <div className="px-4 pt-1 pb-4 @lg:px-5">
          <ValueFields name={name} environments={environments} values={after} onChange={onChange}>
            {before && changed.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                onClick={() => {
                  onUndo();
                  focusRow();
                }}
              >
                Undo changes
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => {
                if (!before) onGone();
                onRemove();
                focusRow();
              }}
            >
              Remove
              <span className="sr-only"> {name}</span>
            </Button>
          </ValueFields>
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

/** Dots for a value, a badge where it is not set. New values are brighter. */
function Cell({ value, changed }: { value: string | undefined; changed: boolean }) {
  return (
    <span aria-hidden="true" className={cn("flex h-6 items-center transition-colors duration-300 @max-2xl:hidden", changed ? "text-foreground" : "text-muted-foreground")}>
      {value === undefined ? (
        <Badge variant="yellow">Not set</Badge>
      ) : value === "" ? (
        "Empty"
      ) : (
        <span className="font-mono tracking-wider">••••••••</span>
      )}
    </span>
  );
}

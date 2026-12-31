"use client";

import { type ReactNode, useState } from "react";
import { Button, type ButtonProps } from "@/components/presets/button";
import { ButtonGroup } from "@/components/presets/button-group";
import {
  DropdownMenu,
  DropdownMenuCheckbox,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/presets/dropdown-menu";
import { cn } from "@/lib/utils";

export interface SplitAction {
  id: string;
  /** Starts with a verb, such as "Send now". */
  label: string;
  /** How it differs from the others, in a few words. */
  description?: string;
  /** A small SVG. Give one to every action or to none. */
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SplitButtonProps extends Pick<ButtonProps, "size" | "loading" | "disabled" | "className"> {
  /** Two to six close variants of one action. The first one starts on the button. */
  actions: SplitAction[];
  /** Does the action with this id. */
  onRun: (id: string) => void;
  /** Picking in the menu only puts the action on the button. People press the button to run it. */
  remember?: boolean;
  /** The action on the button. Only with remember. */
  value?: string;
  defaultValue?: string;
  /** Called when people pick another action. Save it, so it is still there the next time. */
  onValueChange?: (id: string) => void;
  variant?: "default" | "secondary" | "outline" | "destructive";
  /** What screen readers say for the small button. */
  menuLabel?: string;
}

const arrowWidth = { sm: "w-8 px-0", default: "w-9 px-0", lg: "w-11 px-0", icon: "w-9 px-0" };

/** The main action, and a menu with its close variants. */
export function SplitButton({
  actions,
  onRun,
  remember = false,
  value,
  defaultValue,
  onValueChange,
  variant = "default",
  size,
  loading,
  disabled,
  menuLabel = "More options",
  className,
}: SplitButtonProps) {
  const [picked, setPicked] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const wanted = remember ? (value ?? picked) : undefined;
  const main = actions.find(({ id }) => id === wanted) ?? actions[0];
  const hasIcons = actions.some(({ icon }) => icon);
  const listed = remember ? actions : actions.filter((action) => action !== main);
  if (!main) return null;

  function pick(id: string) {
    setPicked(id);
    if (id !== main.id) onValueChange?.(id);
  }

  return (
    <ButtonGroup data-slot="split-button" aria-label={main.label} className={className}>
      <Button
        variant={variant}
        size={size}
        loading={loading}
        disabled={disabled || main.disabled}
        className="min-w-0 flex-1"
        onClick={() => onRun(main.id)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" || loading || disabled) return;
          event.preventDefault();
          setOpen(true);
        }}
      >
        {/* With remember, the button is as wide as its longest label, so the arrow stays under the pointer. */}
        <span className="grid min-w-0">
          {(remember ? actions : [main]).map((action) => (
            <span
              key={action.id}
              aria-hidden={action !== main}
              className={cn(
                "col-start-1 row-start-1 inline-flex min-w-0 items-center justify-center gap-2 transition-[opacity,translate,visibility] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                action !== main && "invisible translate-y-1.5 opacity-0 duration-100",
              )}
            >
              {action.icon}
              <span className="truncate">{action.label}</span>
            </span>
          ))}
        </span>
      </Button>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger
          render={<Button variant={variant} size={size} disabled={disabled || loading} aria-label={menuLabel} className={arrowWidth[size ?? "default"]} />}
        >
          <svg
            viewBox="0 0 24 24"
            className={cn("transition-[rotate] duration-200 motion-reduce:transition-none", open && "rotate-180")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" aria-label={menuLabel} className="w-72 max-w-(--available-width)">
          {listed.map((action) => {
            const face = (
              <span className={cn("flex min-w-0 flex-1 gap-2.5", action.description ? "items-start py-0.5" : "items-center")}>
                {hasIcons && <span className="grid h-5 w-4 shrink-0 place-items-center">{action.icon}</span>}
                <span className="min-w-0">
                  <span className={cn("block leading-5", action.description && "font-medium")}>{action.label}</span>
                  {action.description && <span className="block text-xs leading-snug text-pretty text-muted-foreground">{action.description}</span>}
                </span>
              </span>
            );
            return remember ? (
              <DropdownMenuCheckbox
                key={action.id}
                role="menuitemradio"
                closeOnClick
                label={action.label}
                checked={action === main}
                disabled={action.disabled}
                onCheckedChange={() => pick(action.id)}
              >
                {face}
              </DropdownMenuCheckbox>
            ) : (
              <DropdownMenuItem key={action.id} label={action.label} disabled={action.disabled} onClick={() => onRun(action.id)}>
                {face}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  );
}

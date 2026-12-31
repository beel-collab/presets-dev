"use client";

import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { type ComponentProps, Fragment, type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ContextMenuSub } from "@/components/presets/context-menu";
import {
  DropdownMenu,
  DropdownMenuCheckbox,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/presets/dropdown-menu";
import { Kbd } from "@/components/presets/kbd";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/presets/tooltip";
import { cn } from "@/lib/utils";

export interface ToolOption {
  label: string;
  icon?: ReactNode;
  active?: boolean;
  onSelect: () => void;
}

export interface Tool {
  id: string;
  /** Its name. It stands in the tip, in the menu, and next to the icon with showLabel. */
  label: string;
  icon?: ReactNode;
  showLabel?: boolean;
  /** What is chosen now, such as "100%". The bar shows it in place of the label. */
  value?: string;
  /** Turns the tool into one that is on or off. */
  active?: boolean;
  disabled?: boolean;
  /** The keys that do the same, such as "mod+z". The bar shows them. Your app listens for them. */
  keys?: string;
  /** Stays in the bar longer than the others when there is little room. */
  keep?: boolean;
  onSelect?: () => void;
  /** Makes it a button with a menu, such as for the zoom. */
  options?: ToolOption[];
}

export interface ToolGroup {
  /** Names the group for screen readers, such as "Zoom". */
  label: string;
  tools: Tool[];
}

export interface ToolbarProps extends Omit<ComponentProps<"div">, "children"> {
  /** Names the bar, such as "Drawing tools". */
  "aria-label": string;
  groups: ToolGroup[];
  orientation?: "horizontal" | "vertical";
  /** Where the bar stands in the room it has. */
  align?: "start" | "center" | "end";
  /** The name of the button for the tools that do not fit. */
  moreLabel?: string;
}

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** The size of the more button and of a line between two groups, in pixels. */
const moreSize = 34;
const lineSize = 13;
const gap = 2;

const button = cn(
  "inline-flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-(--radius-button) text-sm font-medium whitespace-nowrap text-foreground outline-ring transition-[color,background-color,scale] select-none active:not-data-disabled:scale-95",
  "hover:not-data-disabled:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100!",
  "aria-pressed:bg-chosen! aria-pressed:text-chosen-ink data-popup-open:bg-accent data-disabled:cursor-not-allowed data-disabled:opacity-35",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
);

export function Toolbar({ groups, orientation = "horizontal", align = "center", moreLabel = "More tools", className, ...props }: ToolbarProps) {
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const roomRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  /** The size of every tool, also of those in the menu now. */
  const sizesRef = useRef(new Map<string, number>());
  const upright = orientation === "vertical";
  const nameOf = (tool: Tool) => `${tool.id}/${tool.value ?? tool.label}`;

  const fit = useCallback(() => {
    const room = roomRef.current;
    const bar = barRef.current;
    if (!room || !bar) return;
    const sizes = sizesRef.current;
    for (const element of bar.querySelectorAll<HTMLElement>("[data-tool]")) sizes.set(element.dataset.tool!, upright ? element.offsetHeight : element.offsetWidth);
    const tools = groups.flatMap((group) => group.tools);
    // A new tool has to be in the bar once, to know its size.
    let next: string[] = [];
    if (tools.every((tool) => sizes.has(nameOf(tool)))) {
      const styles = getComputedStyle(bar);
      const edges = upright
        ? parseFloat(styles.paddingTop) * 2 + parseFloat(styles.borderTopWidth) * 2
        : parseFloat(styles.paddingLeft) * 2 + parseFloat(styles.borderLeftWidth) * 2;
      const space = (upright ? room.clientHeight : room.clientWidth) - edges;
      const leaving = [...tools.filter((tool) => !tool.keep).reverse(), ...tools.filter((tool) => tool.keep).reverse()].map(({ id }) => id);
      const needed = () => {
        const shown = groups.map((group) => group.tools.filter(({ id }) => !next.includes(id))).filter((left) => left.length);
        const widths = shown.flat().reduce((sum, tool) => sum + sizes.get(nameOf(tool))! + gap, 0);
        return widths + Math.max(shown.length - 1, 0) * lineSize + (next.length ? moreSize : -gap);
      };
      while (next.length < leaving.length && needed() > space) next = leaving.slice(0, next.length + 1);
    }
    setHidden((now) => (now.length === next.length && now.every((id, index) => id === next[index]) ? now : next));
  }, [groups, upright]);

  useBrowserLayoutEffect(fit, [fit, hidden]);
  useEffect(() => {
    const observer = new ResizeObserver(fit);
    observer.observe(roomRef.current!);
    // The letters can get another width when the font arrives.
    document.fonts.ready.then(fit);
    return () => observer.disconnect();
  }, [fit]);

  const inBar = groups.map((group) => ({ ...group, tools: group.tools.filter(({ id }) => !hidden.includes(id)) })).filter(({ tools }) => tools.length);
  const inMenu = groups.map((group) => ({ ...group, tools: group.tools.filter(({ id }) => hidden.includes(id)) })).filter(({ tools }) => tools.length);
  const activeInMenu = inMenu.flatMap(({ tools }) => tools).filter(({ active }) => active);
  const side = upright ? "right" : "top";

  return (
    <div
      ref={roomRef}
      className={cn("flex min-w-0", upright ? "h-full min-h-0 w-fit flex-col" : "w-full", align === "center" ? "justify-center" : align === "end" ? "justify-end" : "justify-start")}
    >
      <TooltipProvider>
        <BaseToolbar.Root
          data-slot="toolbar"
          orientation={orientation}
          className={cn("flex w-fit shrink-0 items-center rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) p-1 text-popover-foreground", upright && "h-fit flex-col", className)}
          style={{ gap }}
          {...props}
          ref={barRef}
        >
          {inBar.map((group, index) => (
            <Fragment key={group.label}>
              {index > 0 && <span aria-hidden="true" className={cn("shrink-0 bg-border", upright ? "my-1 h-px w-5" : "mx-1 h-5 w-px")} style={{ [upright ? "marginBlock" : "marginInline"]: (lineSize - gap - 1) / 2 }} />}
              <BaseToolbar.Group aria-label={group.label} className={cn("flex items-center", upright && "flex-col")} style={{ gap }}>
                {group.tools.map((tool) => (
                  <BarTool key={tool.id} tool={tool} name={nameOf(tool)} side={side} />
                ))}
              </BaseToolbar.Group>
            </Fragment>
          ))}
          {inMenu.length > 0 && (
            <DropdownMenu>
              <BaseToolbar.Button
                render={<DropdownMenuTrigger />}
                aria-label={activeInMenu.length ? `${moreLabel}, ${activeInMenu.map(({ label }) => label).join(", ")}` : moreLabel}
                className={cn(button, "w-9", activeInMenu.length > 0 && "bg-chosen text-chosen-ink")}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M5 10.3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm7 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm7 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Z" />
                </svg>
              </BaseToolbar.Button>
              <DropdownMenuContent side={side} align="end" className="min-w-52">
                {inMenu.map((group, index) => (
                  <Fragment key={group.label}>
                    {index > 0 && <DropdownMenuSeparator />}
                    <DropdownMenuGroup aria-label={group.label}>
                      {group.tools.map((tool) => (
                        <MenuTool key={tool.id} tool={tool} />
                      ))}
                    </DropdownMenuGroup>
                  </Fragment>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </BaseToolbar.Root>
      </TooltipProvider>
    </div>
  );
}

function BarTool({ tool, name, side }: { tool: Tool; name: string; side: "top" | "right" }) {
  const { label, icon, showLabel, value, active, disabled, keys, onSelect, options } = tool;
  const wide = showLabel || value || !icon;
  const face = (
    <>
      {icon}
      {wide && (value ?? label)}
    </>
  );

  if (options)
    return (
      <DropdownMenu>
        <BaseToolbar.Button render={<DropdownMenuTrigger />} data-tool={name} disabled={disabled} aria-label={value ? `${label}, ${value}` : wide ? undefined : label} className={cn(button, "gap-1 ps-2.5 pe-1.5 tabular-nums")}>
          {face}
          <svg viewBox="0 0 24 24" className="size-4 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m7 10 5 5 5-5" />
          </svg>
        </BaseToolbar.Button>
        <DropdownMenuContent side={side}>
          <Options options={options} />
        </DropdownMenuContent>
      </DropdownMenu>
    );

  const own = (
    <BaseToolbar.Button data-tool={name} disabled={disabled} aria-label={wide ? undefined : label} aria-pressed={active} onClick={onSelect} className={cn(button, wide && "px-3")}>
      {face}
    </BaseToolbar.Button>
  );
  if (wide && !keys) return own;
  return (
    <Tooltip>
      <TooltipTrigger render={own} />
      <TooltipContent side={side} className="flex items-center gap-2">
        {label}
        {keys && <Kbd keys={keys} />}
      </TooltipContent>
    </Tooltip>
  );
}

function MenuTool({ tool: { label, icon, value, active, disabled, keys, onSelect, options } }: { tool: Tool }) {
  const face = (
    <>
      {icon}
      <span className="flex-1">{label}</span>
      {keys && <Kbd keys={keys} className="text-muted-foreground pointer-coarse:hidden" />}
    </>
  );
  if (options)
    return (
      <ContextMenuSub disabled={disabled} label={<span className="flex flex-1 items-center gap-2.5 [&_svg]:size-4 [&_svg]:text-muted-foreground">{icon}{label}<span className="ms-auto text-muted-foreground tabular-nums">{value}</span></span>}>
        <Options options={options} />
      </ContextMenuSub>
    );
  if (active === undefined)
    return (
      <DropdownMenuItem disabled={disabled} onClick={onSelect}>
        {face}
      </DropdownMenuItem>
    );
  return (
    <DropdownMenuCheckbox checked={active} disabled={disabled} onCheckedChange={onSelect}>
      <span className="flex flex-1 items-center gap-2.5">{face}</span>
    </DropdownMenuCheckbox>
  );
}

function Options({ options }: { options: ToolOption[] }) {
  return options.map(({ label, icon, active, onSelect }) =>
    active === undefined ? (
      <DropdownMenuItem key={label} onClick={onSelect}>
        {icon}
        {label}
      </DropdownMenuItem>
    ) : (
      <DropdownMenuCheckbox key={label} checked={active} closeOnClick onCheckedChange={onSelect}>
        <span className="flex items-center gap-2.5">
          {icon}
          {label}
        </span>
      </DropdownMenuCheckbox>
    ),
  );
}

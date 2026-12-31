"use client";

import { Toolbar } from "@base-ui/react/toolbar";
import type { ReactNode, Ref } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Kbd } from "@/components/presets/kbd";
import type { BlockKind, ListKind } from "@/components/presets/text-editor-blocks";
import type { Format, Mark } from "@/components/presets/text-editor-commands";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/presets/tooltip";
import { cn } from "@/lib/utils";

export type Action = { block: BlockKind } | { mark: Mark } | { list: ListKind } | "code" | "link";

const blocks: { kind: BlockKind; name: string; className?: string; keys?: string }[] = [
  { kind: "p", name: "Text", keys: "mod+alt+0" },
  { kind: "h2", name: "Heading", className: "text-lg font-semibold sm:text-base", keys: "mod+alt+1" },
  { kind: "h3", name: "Small heading", className: "font-semibold", keys: "mod+alt+2" },
  { kind: "blockquote", name: "Quote", className: "border-s-2 border-foreground/25 ps-2" },
  { kind: "pre", name: "Code block", className: "font-mono text-sm sm:text-xs" },
];

const tools: { name: string; action: Action; keys: string; icon: string }[][] = [
  [
    { name: "Bold", action: { mark: "bold" }, keys: "mod+b", icon: "M7 5h6a3.5 3.5 0 0 1 0 7H7V5Zm0 7h7a3.5 3.5 0 0 1 0 7H7v-7Z" },
    { name: "Italic", action: { mark: "italic" }, keys: "mod+i", icon: "M10 5h8M6 19h8M14.5 5l-5 14" },
    { name: "Strikethrough", action: { mark: "strikeThrough" }, keys: "mod+shift+x", icon: "M4 12h16M16.5 7.5C16 5.8 14.3 5 12 5 9.5 5 7.5 6.2 7.5 8.3c0 1 .4 1.7 1.2 2.2M7 16c.5 2 2.5 3 5 3 2.8 0 4.8-1.3 4.8-3.5 0-.6-.1-1-.4-1.5" },
    { name: "Code", action: "code", keys: "mod+e", icon: "m8.5 7-5 5 5 5M15.5 7l5 5-5 5" },
    { name: "Link", action: "link", keys: "mod+k", icon: "M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" },
  ],
  [
    { name: "Bulleted list", action: { list: "ul" }, keys: "mod+shift+8", icon: "M10 6.5h10M10 12h10M10 17.5h10M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" },
    { name: "Numbered list", action: { list: "ol" }, keys: "mod+shift+7", icon: "M10.5 6.5H20M10.5 12H20M10.5 17.5H20M4 5l1.5-1v5M4 14.8c.2-1.7 2.9-1.6 2.7 0-.1 1-2.7 2.2-2.7 3.7h2.8" },
  ],
];

function isOn(action: Action, format: Format) {
  if (action === "code") return format.code;
  if (action === "link") return format.link !== undefined;
  if ("mark" in action) return format[action.mark];
  if ("list" in action) return format.list === action.list;
  return format.block === action.block;
}

/** Bold in a heading and any mark in a code block would not be saved, so they are off there. */
function isOff(action: Action, { block }: Format) {
  if (block === "pre") return !(typeof action === "object" && "list" in action);
  return block !== "p" && block !== "blockquote" && typeof action === "object" && "mark" in action && action.mark === "bold";
}

const button = cn(
  "inline-flex h-8 pointer-coarse:h-9 shrink-0 cursor-pointer items-center justify-center rounded-(--radius-button) text-sm text-muted-foreground outline-ring transition-colors select-none",
  "hover:not-data-disabled:bg-accent hover:not-data-disabled:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none",
  "aria-pressed:bg-secondary aria-pressed:text-foreground data-popup-open:bg-accent data-popup-open:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-40",
);

export interface TextEditorToolbarProps {
  format: Format;
  disabled?: boolean;
  /** The id of the text it changes. */
  controls: string;
  onAction: (action: Action) => void;
  /** Where the focus goes after choosing from the menu. */
  finalFocus: () => HTMLElement | null;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

export function TextEditorToolbar({ format, disabled, controls, onAction, finalFocus, ref }: TextEditorToolbarProps) {
  return (
    <TooltipProvider>
      <Toolbar.Root
        ref={ref}
        data-slot="text-editor-toolbar"
        aria-label="Formatting"
        aria-controls={controls}
        disabled={disabled}
        // Without this, pressing a button would take the selection out of the text.
        onMouseDown={(event) => event.preventDefault()}
        className="flex items-center gap-0.5 overflow-x-auto border-b p-1.5 [scrollbar-width:none] @max-md:gap-0 @md:flex-wrap"
      >
        <DropdownMenu>
          <Toolbar.Button render={<DropdownMenuTrigger />} className={cn(button, "w-32 justify-between gap-1 px-2.5 text-foreground @max-md:w-auto @max-md:pr-1.5")}>
            <span className="sr-only">Kind of text: </span>
            {blocks.find(({ kind }) => kind === format.block)?.name}
            <svg viewBox="0 0 24 24" className="size-4 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m7 10 5 5 5-5" />
            </svg>
          </Toolbar.Button>
          <DropdownMenuContent className="min-w-56" finalFocus={finalFocus}>
            {blocks.map(({ kind, name, className, keys }) => (
              <DropdownMenuItem key={kind} onClick={() => onAction({ block: kind })} className="min-h-9 justify-between gap-6 sm:min-h-8">
                <span className={className}>{name}</span>
                {keys && <Kbd keys={keys} className="text-muted-foreground pointer-coarse:hidden" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        {tools.map((group, index) => (
          <Toolbar.Group key={index} aria-label={index ? "Lists" : "Marks"} className="flex shrink-0 items-center gap-0.5 before:mx-1 before:h-5 before:w-px before:bg-border @max-md:gap-0 @max-md:before:hidden">
            {group.map(({ name, action, keys, icon }) => (
              <Tooltip key={name}>
                <TooltipTrigger
                  render={
                    <Toolbar.Button
                      aria-label={name}
                      aria-pressed={isOn(action, format)}
                      disabled={isOff(action, format)}
                      onClick={() => onAction(action)}
                      className={cn(button, "w-9 @max-md:w-8 sm:w-8")}
                    />
                  }
                >
                  <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={icon} />
                  </svg>
                </TooltipTrigger>
                <TooltipContent className="flex items-center gap-2">
                  {name}
                  <Kbd keys={keys} />
                </TooltipContent>
              </Tooltip>
            ))}
          </Toolbar.Group>
        ))}
      </Toolbar.Root>
    </TooltipProvider>
  );
}

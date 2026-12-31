"use client";

import type { ComponentProps, ReactNode } from "react";
import { Breadcrumb } from "@/components/presets/breadcrumb";
import { Button } from "@/components/presets/button";
import { ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut } from "@/components/presets/context-menu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Icon, icons } from "@/components/presets/file-browser-foot";
import { columns, type FileView } from "@/components/presets/file-browser-item";
import type { BrowserFile } from "@/components/presets/file-browser-state";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { cn } from "@/lib/utils";

/** One step of the path. It takes files that are dropped on it. */
function PathButton({ href, className, ...props }: ComponentProps<"button"> & { href?: string }) {
  return <button type="button" data-path={href} data-drop={href} {...props} className={cn(className, "cursor-pointer")} />;
}

export interface FileBrowserHeadProps {
  title: string;
  /** From the first folder to the one people are in. */
  path: BrowserFile[];
  /** The step of the path that something is held over. */
  over?: string;
  view: FileView;
  onViewChange: (view: FileView) => void;
  disabled: boolean;
  onAddFiles: () => void;
  onAddFolder: () => void;
  /** Whether the Add button gets the focus back. Not when a field for a name is open. */
  takesFocus: () => boolean;
}

/** The path, the switch between tiles and list, and the button to add something. */
export function FileBrowserHead({ title, path, over, view, onViewChange, disabled, onAddFiles, onAddFolder, takesFocus }: FileBrowserHeadProps) {
  const items = [{ title, href: "" }, ...path.map(({ id, name }) => ({ title: name, href: id }))];
  return (
    <div className="flex items-center gap-2 border-b py-3 pr-3 pl-4">
      {over !== undefined && <style>{`[data-path="${CSS.escape(over)}"] { background-color: var(--blue-soft); color: var(--blue-ink); }`}</style>}
      <div className="min-w-0 flex-1">
        <Breadcrumb items={items} link={PathButton} className="text-base [&_[aria-current]]:font-semibold" />
      </div>
      <SegmentedControl
        aria-label="Show as"
        iconOnly
        value={view}
        onValueChange={onViewChange}
        options={[
          { value: "tiles", label: "Tiles", icon: <Icon path={icons.tiles} /> },
          { value: "list", label: "List", icon: <Icon path={icons.list} /> },
        ]}
        className="pointer-coarse:h-11"
      />
      <DropdownMenu>
        <DropdownMenuTrigger disabled={disabled} render={<Button className="px-3.5 pointer-coarse:h-11" />}>
          <Icon path={icons.plus} />
          Add
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" finalFocus={takesFocus}>
          <DropdownMenuItem onClick={onAddFiles}>
            <Icon path={icons.upload} />
            Files from this device
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onAddFolder}>
            <Icon path={icons.folder} />
            New folder
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export type SortBy = "name" | "changed" | "size";
export interface Sort {
  by: SortBy;
  down: boolean;
}

/** The names of the columns in the list. Pressing one sorts by it. */
export function ListHead({ sort, onSort }: { sort: Sort; onSort: (sort: Sort) => void }) {
  const names: [SortBy, ReactNode][] = [
    ["name", "Name"],
    ["changed", "Changed"],
    ["size", "Size"],
  ];
  return (
    <div role="row" className={cn(columns, "sticky top-0 z-[5] -mx-2 -mt-2 mb-1 border-b bg-card px-2 py-1 @max-xl:hidden")}>
      {names.map(([by, label]) => {
        const isOn = sort.by === by;
        return (
          <div key={by} role="columnheader" aria-sort={isOn ? (sort.down ? "descending" : "ascending") : "none"} className={cn("flex", by === "name" && "pl-8", by === "changed" && "-ml-2", by === "size" && "justify-end pr-2")}>
            <button
              type="button"
              onClick={() => onSort({ by, down: isOn && !sort.down })}
              className={cn(
                "flex h-8 cursor-pointer items-center gap-1 rounded-(--radius-button) px-2 text-xs font-medium text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2",
                isOn && "font-semibold text-foreground",
                by === "size" && "flex-row-reverse",
              )}
            >
              {label}
              <Icon path={!isOn ? "m8 9 4-4 4 4M8 15l4 4 4-4" : sort.down ? "M12 5v14m-5-5 5 5 5-5" : "M12 19V5m-5 5 5-5 5 5"} className={cn("size-3.5", !isOn && "opacity-50")} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export interface FileMenuProps {
  /** How many are chosen. Without any, the menu is about the folder. */
  chosen: number;
  isFailed: boolean;
  onOpen: () => void;
  onRename: () => void;
  onMove: () => void;
  onDelete: () => void;
  onAddFiles: () => void;
  onAddFolder: () => void;
}

/** What a right click or a long press offers. */
export function FileMenu({ chosen, isFailed, onOpen, onRename, onMove, onDelete, onAddFiles, onAddFolder }: FileMenuProps) {
  if (!chosen)
    return (
      <>
        <ContextMenuItem onClick={onAddFolder}>New folder</ContextMenuItem>
        <ContextMenuItem onClick={onAddFiles}>Files from this device</ContextMenuItem>
      </>
    );
  return (
    <>
      {chosen === 1 && (
        <>
          <ContextMenuItem onClick={onOpen}>
            {isFailed ? "Try again" : "Open"}
            <ContextMenuShortcut>Enter</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={onRename}>
            Rename
            <ContextMenuShortcut>F2</ContextMenuShortcut>
          </ContextMenuItem>
        </>
      )}
      <ContextMenuItem onClick={onMove}>Move to…</ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem variant="destructive" onClick={onDelete}>
        Delete
      </ContextMenuItem>
    </>
  );
}

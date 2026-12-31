"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuSub, ContextMenuTrigger } from "@/components/presets/context-menu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { photos } from "@/registry/examples/cover-flow/photos";

export default function ContextMenuWithButton() {
  const [last, setLast] = useState("Edited yesterday");

  // One list for both menus, so they never differ.
  const items = (
    <>
      <ContextMenuItem onClick={() => setLast("Renamed just now")}>Rename</ContextMenuItem>
      <ContextMenuSub label="Move to">
        <ContextMenuItem onClick={() => setLast("Moved to Drafts")}>Drafts</ContextMenuItem>
        <ContextMenuItem onClick={() => setLast("Moved to Archive")}>Archive</ContextMenuItem>
      </ContextMenuSub>
      <ContextMenuSeparator />
      <ContextMenuItem variant="destructive" onClick={() => setLast("Deleted")}>
        Delete
      </ContextMenuItem>
    </>
  );

  return (
    <ContextMenu>
      <ContextMenuTrigger className="w-full max-w-64 overflow-hidden rounded-xl border bg-card transition-colors data-popup-open:border-muted-foreground motion-reduce:transition-none">
        <img src={photos.coast(512, 288)} alt="Steep green cliffs beside a beach and a turquoise sea" className="block aspect-video w-full object-cover" />
        <div className="flex items-center gap-2 py-2 pr-2 pl-4 text-sm">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">Launch cover</p>
            <p role="status" className="truncate text-xs text-muted-foreground">
              {last}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Actions for Launch cover" />}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M5 10.25a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5m7 0a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5m7 0a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5" />
              </svg>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">{items}</DropdownMenuContent>
          </DropdownMenu>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent>{items}</ContextMenuContent>
    </ContextMenu>
  );
}

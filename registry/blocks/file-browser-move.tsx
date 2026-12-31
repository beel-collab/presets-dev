"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/presets/dialog";
import { FilePicture } from "@/components/presets/file-browser-picture";
import { type BrowserFile, withInside } from "@/components/presets/file-browser-state";
import { type TreeItem, TreeView } from "@/components/presets/tree-view";

/** The id of the first level in the tree. */
const top = "top level";
const icon = <FilePicture small file={{ id: "", name: "", isFolder: true, changed: "" }} className="h-4 w-5 [&_svg]:size-full" />;

export interface MoveDialogProps {
  /** What to move. The dialog is open while there is something. */
  ids?: string[];
  files: BrowserFile[];
  /** The name of the first level. */
  title: string;
  /** The folder people are in. */
  folder?: string;
  canMove: (ids: string[], folder?: string) => boolean;
  onMove: (ids: string[], folder?: string) => void;
  onClose: () => void;
  finalFocus: () => HTMLElement | null;
}

/** Moving without dragging: all folders as a tree, and one button. */
export function MoveDialog(props: MoveDialogProps) {
  const { ids, onClose, finalFocus } = props;
  // Keeps the words while it closes.
  const [last, setLast] = useState(ids);
  if (ids && ids !== last) setLast(ids);
  return (
    <Dialog open={Boolean(ids)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent finalFocus={finalFocus} className="gap-4">
        {last && <Choose key={last.join()} {...props} ids={last} />}
      </DialogContent>
    </Dialog>
  );
}

function Choose({ ids, files, title, folder, canMove, onMove }: MoveDialogProps & { ids: string[] }) {
  const [target, setTarget] = useState<string>();
  // A folder cannot go into itself, so it is not in the tree.
  const gone = new Set(withInside(files, ids).map(({ id }) => id));
  const below = (parent?: string): TreeItem[] =>
    files
      .filter((file) => file.isFolder && file.folder === parent && !gone.has(file.id))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
      .map((file) => {
        const children = below(file.id);
        return { id: file.id, name: file.name, icon, children: children.length ? children : undefined };
      });

  const open = [top];
  for (let id = folder; id; id = files.find((file) => file.id === id)?.folder) open.push(id);
  const chosen = target === top ? undefined : target;
  const isPossible = target !== undefined && canMove(ids, chosen);
  const name = target === top ? title : files.find(({ id }) => id === target)?.name;

  return (
    <>
      <DialogHeader>
        <DialogTitle>Move {ids.length === 1 ? files.find(({ id }) => id === ids[0])?.name : `${ids.length} items`}</DialogTitle>
        <DialogDescription>Choose a folder.</DialogDescription>
      </DialogHeader>
      <TreeView
        label="Folders"
        items={[{ id: top, name: title, icon, children: below() }]}
        defaultExpanded={open}
        selected={target ?? ""}
        onSelect={({ id }) => setTarget(id)}
        className="-mx-2 max-h-72 min-h-40 overflow-y-auto p-0.5"
      />
      <DialogFooter>
        <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
        <Button disabled={!isPossible} focusableWhenDisabled onClick={() => onMove(ids, chosen)} className="max-w-full min-w-0">
          <span className="truncate">{target !== undefined && !isPossible ? "Already there" : name ? `Move to ${name}` : "Move"}</span>
        </Button>
      </DialogFooter>
    </>
  );
}

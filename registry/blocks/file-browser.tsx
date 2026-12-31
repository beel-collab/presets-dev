"use client";

import { type MouseEvent, type PointerEvent, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "@/components/presets/context-menu";
import { EmptyState } from "@/components/presets/empty-state";
import { isField, useChoice } from "@/components/presets/file-browser-choice";
import { Hand, useFileDrag, useFrame, useGlide } from "@/components/presets/file-browser-drag";
import { FileBrowserFoot } from "@/components/presets/file-browser-foot";
import { FileBrowserHead, FileMenu, ListHead, type Sort } from "@/components/presets/file-browser-head";
import { FileItem, type FileView } from "@/components/presets/file-browser-item";
import { MoveDialog } from "@/components/presets/file-browser-move";
import { FilePicture } from "@/components/presets/file-browser-picture";
import { FilePreview } from "@/components/presets/file-browser-preview";
import { type BrowserFile, count, type FileChange, type UploadFile, useFiles } from "@/components/presets/file-browser-state";
import { useFileDrop } from "@/components/presets/file-drop";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export type { BrowserFile, FileChange, FileView, UploadFile };

export interface FileBrowserProps {
  /** All files and folders, in any order. An item says in which folder it is. Pass a new array when something changed on the server. Leave it out while you load. */
  files?: BrowserFile[];
  /** The name of the first level. */
  title?: string;
  /** The id of the folder to start in. */
  defaultFolder?: string;
  defaultView?: FileView;
  onViewChange?: (view: FileView) => void;
  /** Saves one change. It shows at once. When the promise fails, it goes back and people see a message. */
  onSave: (change: FileChange) => Promise<unknown>;
  /** Sends one new file. When the promise fails, people can try again. */
  onUpload: UploadFile;
  /** Shows gray shapes while you load the files. */
  loading?: boolean;
  /** Pass it when loading failed. A button calls it. */
  onRetry?: () => void;
  locale?: string;
  className?: string;
}

/** The first level in data-drop and in the path. */
const top = "";
const noFiles: BrowserFile[] = [];

export function FileBrowser({
  files: source,
  title = "Files",
  defaultFolder,
  defaultView = "tiles",
  onViewChange,
  onSave,
  onUpload,
  loading: isLoading = false,
  onRetry,
  locale = "en-US",
  className,
}: FileBrowserProps) {
  const loading = isLoading || (!source && !onRetry);
  const state = useFiles(source ?? noFiles, onSave, onUpload);
  const { files, sending } = state;
  const [chosenFolder, setFolder] = useState(defaultFolder);
  // Somebody else can delete the folder people are in. Then they are back at the first level.
  const folder = files.some(({ id }) => id === chosenFolder) ? chosenFolder : undefined;
  const [view, setView] = useState(defaultView);
  const [sort, setSort] = useState<Sort>({ by: "name", down: false });
  const [renaming, setRenaming] = useState<string>();
  const [moving, setMoving] = useState<string[]>();
  const [previewed, setPreviewed] = useState<string>();

  const root = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const isTouch = useRef(false);
  const remember = useGlide(area);

  const shown = useMemo(() => {
    const compare = new Intl.Collator(locale, { numeric: true, sensitivity: "base" }).compare;
    const way = sort.down ? -1 : 1;
    return files
      .filter((file) => file.folder === folder)
      .sort(
        (a, b) =>
          // Folders come first, whatever the order is.
          Number(b.isFolder ?? false) - Number(a.isFolder ?? false) ||
          way * (sort.by === "size" ? (a.size ?? 0) - (b.size ?? 0) : sort.by === "changed" ? Date.parse(a.changed) - Date.parse(b.changed) : compare(a.name, b.name)) ||
          compare(a.name, b.name),
      );
  }, [files, folder, sort, locale]);
  const insides = useMemo(() => {
    const amounts = new Map<string, number>();
    for (const { folder: parent } of files) if (parent) amounts.set(parent, (amounts.get(parent) ?? 0) + 1);
    return amounts;
  }, [files]);
  const choice = useChoice(area, shown);
  const { chosen, tabStop, place } = choice;
  const path = state.pathTo(folder);
  const nameOf = (id: string) => (id === top ? title : (files.find((file) => file.id === id)?.name ?? ""));

  function go(next: string | undefined, keepHand = false) {
    const isDeeper = path.every(({ id }) => id !== next) && next !== undefined;
    const from = folder;
    flushSync(() => {
      setFolder(next);
      choice.clear();
      setRenaming(undefined);
      if (!keepHand) state.setNote(undefined);
    });
    if (area.current) area.current.scrollTop = 0;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      area.current?.querySelector("[role=grid]")?.animate({ opacity: [0, 1], translate: [isDeeper ? "0 0.75rem" : "0 -0.75rem", "0 0"] }, { duration: 220, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    // Going up, people are back on the folder they came from.
    const child = files.find((file) => file.id === from && file.folder === next) ?? state.pathTo(from).find((file) => file.folder === next);
    const first = area.current?.querySelector<HTMLElement>("[data-id]")?.dataset.id;
    choice.focus(child?.id ?? first);
  }

  function open(id: string) {
    const file = files.find((one) => one.id === id);
    if (sending[id]?.failed) state.retry([id]);
    else if (file?.isFolder) go(id);
    else if (file) setPreviewed(id);
  }

  function move(ids: string[], to: string | undefined) {
    remember();
    const at = shown.findIndex(({ id }) => id === ids[0]);
    const rest = shown.filter(({ id }) => !ids.includes(id));
    flushSync(() => {
      state.move(ids, to, nameOf(to ?? top));
      setMoving(undefined);
      // The files went into the folder people look at, so they stay chosen.
      choice.choose(to === folder ? ids : []);
    });
    choice.focus(to === folder ? ids[0] : (rest[Math.max(0, at)] ?? rest.at(-1))?.id);
  }

  function remove(ids: string[]) {
    if (!ids.length) return;
    remember();
    const at = shown.findIndex(({ id }) => id === ids[0]);
    const rest = shown.filter(({ id }) => !ids.includes(id));
    flushSync(() => {
      state.remove(ids);
      choice.clear();
    });
    choice.focus((rest[at] ?? rest.at(-1))?.id);
  }

  function undo() {
    remember();
    let ids: string[] | undefined;
    flushSync(() => {
      ids = state.undo();
    });
    if (!ids) return;
    const here = ids.filter((id) => choice.rowOf(id));
    flushSync(() => choice.choose(here));
    choice.focus(here[0]);
  }

  function addFolder() {
    remember();
    let id = "";
    flushSync(() => {
      id = state.addFolder(folder, new Date().toISOString());
      choice.clear();
      choice.setActive(id);
      setRenaming(id);
    });
    choice.rowOf(id)?.scrollIntoView({ block: "nearest" });
  }

  function add(list: File[]) {
    if (!list.length) return;
    remember();
    let ids: string[] = [];
    flushSync(() => {
      ids = state.upload(list, folder, new Date().toISOString());
      choice.clear();
    });
    choice.focus(ids[0]);
  }

  const drag = useFileDrag({
    view: area,
    onLift(id) {
      if (chosen.includes(id)) return [id, ...chosen.filter((one) => one !== id)];
      choice.choose([id]);
      return [id];
    },
    canMove: (ids, to) => state.canMove(ids, to || undefined),
    onMove: (ids, to) => move(ids, to || undefined),
    onEnter: (to) => to !== (folder ?? top) && go(to || undefined, true),
  });
  const frame = useFrame({ view: area, onChange: (ids) => choice.choose(ids) });
  const dropped = useFileDrop(root, { wholePage: false, disabled: loading || Boolean(onRetry), onFiles: add });
  const held = drag.drag;

  const idAt = (target: EventTarget) => (target as Element).closest<HTMLElement>("[data-id]")?.dataset.id;

  function pointerDown(event: PointerEvent) {
    isTouch.current = event.pointerType === "touch";
    if (isField(event.target)) return;
    const id = idAt(event.target);
    if (id && !renaming) drag.press(event, id);
    else if (!id && !(event.target as Element).closest("button, [role=columnheader]")) frame.press(event);
  }

  function click(event: MouseEvent) {
    if (isField(event.target)) return;
    const id = idAt(event.target);
    if (!id) {
      if (!frame.wasFrame() && !(event.target as Element).closest("button")) choice.clear();
      return;
    }
    if (event.detail && drag.wasDrag()) return;
    choice.setActive(id);
    const isCheck = (event.target as Element).closest("[data-check]");
    if (event.shiftKey) choice.range(id);
    else if (isCheck || event.metaKey || event.ctrlKey) choice.toggle(id);
    // With a finger, one tap opens. Once something is chosen, a tap chooses more.
    else if (isTouch.current) (chosen.length ? choice.toggle : open)(id);
    else choice.choose([id]);
  }

  const isReady = !loading && !onRetry;
  const startMove = () => setMoving(chosen);

  return (
    <Card
      ref={root}
      data-slot="file-browser"
      onKeyDown={(event) =>
        !held &&
        choice.onKeyDown(event, {
          isList: view === "list",
          open,
          goUp: () => folder && go(path.at(-1)?.folder),
          rename: setRenaming,
          remove,
          undo: state.note?.undo && undo,
        })
      }
      onClick={(event) => {
        // The path can fold into a menu, which is somewhere else on the page.
        const to = (event.target as Element).closest<HTMLElement>("[data-path]")?.dataset.path;
        if (to !== undefined) go(to || undefined);
      }}
      className={cn("@container relative h-[40rem] max-h-[calc(100dvh-2rem)] w-full max-w-4xl gap-0 overflow-hidden p-0 text-sm", className)}
    >
      <FileBrowserHead
        title={title}
        path={path}
        over={held?.over}
        view={view}
        onViewChange={(to) => {
          remember("[data-picture]");
          setView(to);
          onViewChange?.(to);
        }}
        disabled={!isReady}
        onAddFiles={() => picker.current?.click()}
        onAddFolder={addFolder}
        takesFocus={() => !renaming}
      />
      <input
        ref={picker}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          add([...(event.target.files ?? [])]);
          // So the same file can be added again after it was deleted.
          event.target.value = "";
        }}
      />

      <ContextMenu>
        <ContextMenuTrigger
          ref={area}
          tabIndex={-1}
          data-drop={folder ?? top}
          onFocus={(event) => {
            const id = idAt(event.target);
            if (id) choice.setActive(id);
          }}
          onPointerDown={pointerDown}
          onClick={click}
          onDoubleClick={(event) => {
            const id = idAt(event.target);
            if (id && !isTouch.current && !isField(event.target) && !(event.target as Element).closest("[data-check]")) open(id);
          }}
          onContextMenu={(event) => {
            const id = idAt(event.target);
            if (id && !chosen.includes(id)) choice.choose([id]);
            else if (!id) choice.clear();
            if (id) choice.setActive(id);
          }}
          // The end fades out, so people see that there is more.
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain [mask-image:linear-gradient(to_top,transparent,black_2.5rem)] pb-5 outline-none"
        >
          {!isReady ? (
            loading ? (
              <Waiting />
            ) : (
              <EmptyState kind="error" title="The files did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} className="min-h-full justify-center" />
            )
          ) : shown.length === 0 ? (
            <EmptyState
              title={folder ? "This folder is empty" : "No files yet"}
              description={<span className="pointer-coarse:hidden">Drop files here, or choose them.</span>}
              action={
                <Button variant="secondary" onClick={() => picker.current?.click()}>
                  Choose files
                </Button>
              }
              className="min-h-full justify-center"
            />
          ) : (
            <div role="grid" aria-label={nameOf(folder ?? top)} aria-multiselectable="true" className={view === "list" ? "p-2" : "grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-1 p-3 @xl:grid-cols-[repeat(auto-fill,minmax(8.25rem,1fr))]"}>
              {view === "list" && (
                <ListHead
                  sort={sort}
                  onSort={(to) => {
                    remember();
                    setSort(to);
                  }}
                />
              )}
              {shown.map((file) => (
                <FileItem
                  key={file.id}
                  file={file}
                  view={view}
                  inside={insides.get(file.id) ?? 0}
                  isChosen={chosen.includes(file.id)}
                  isTabStop={file.id === tabStop}
                  isOver={held?.over === file.id}
                  isLifted={held?.ids.includes(file.id) ?? false}
                  sending={sending[file.id]}
                  rename={
                    file.id !== renaming
                      ? undefined
                      : {
                          wrong: (name) => state.wrongName(file.id, name),
                          onDone(name, byKey) {
                            remember();
                            flushSync(() => {
                              setRenaming(undefined);
                              if (name === undefined) return;
                              state.rename(file.id, name);
                              // So the line at the bottom has room for Undo.
                              choice.clear();
                            });
                            if (byKey) choice.focus(file.id);
                          },
                        }
                  }
                  locale={locale}
                />
              ))}
            </div>
          )}
          {frame.element}
        </ContextMenuTrigger>
        <ContextMenuContent finalFocus={() => (renaming ? false : place())}>
          <FileMenu
            chosen={chosen.length}
            isFailed={chosen.some((id) => sending[id]?.failed)}
            onOpen={() => open(chosen[0])}
            onRename={() => setRenaming(chosen[0])}
            onMove={startMove}
            onDelete={() => remove(chosen)}
            onAddFiles={() => picker.current?.click()}
            onAddFolder={addFolder}
          />
        </ContextMenuContent>
      </ContextMenu>

      <FileBrowserFoot
        summary={isReady ? count(shown.length, "item") : ""}
        chosen={chosen}
        size={state.sizeOf(chosen)}
        note={state.note}
        failed={shown.filter(({ id }) => sending[id]?.failed).map(({ id }) => id)}
        drag={held && (held.over === undefined ? "Hold it over a folder" : `Move ${held.ids.length === 1 ? nameOf(held.ids[0]) : count(held.ids.length, "item")} to ${nameOf(held.over)}`)}
        locale={locale}
        onMove={startMove}
        onRename={() => setRenaming(chosen[0])}
        onDelete={() => remove(chosen)}
        onClear={() => {
          flushSync(() => choice.clear());
          choice.focus();
        }}
        onUndo={undo}
        onRetry={(ids) => {
          state.retry(ids);
          choice.focus(ids[0]);
        }}
      />

      {dropped && (
        <div className="pointer-events-none absolute inset-2 z-20 grid place-items-center rounded-lg border-2 border-dashed border-primary bg-blue-soft/90 text-base font-semibold text-blue-ink">
          Drop to add {dropped.count > 1 ? `${dropped.count} files` : "it"} to {nameOf(folder ?? top)}
        </div>
      )}
      {held && (
        <Hand stack={drag.stack} number={held.ids.length}>
          {held.ids.slice(0, 3).map((id) => {
            const file = files.find((one) => one.id === id);
            return file && <FilePicture key={id} file={file} inside={insides.get(id)} />;
          })}
        </Hand>
      )}
      <MoveDialog ids={moving} files={files} title={title} folder={folder} canMove={state.canMove} onMove={move} onClose={() => setMoving(undefined)} finalFocus={place} />
      <FilePreview
        files={shown.filter((file) => !file.isFolder && !sending[file.id])}
        id={previewed}
        onIdChange={(id) => {
          setPreviewed(id);
          if (id === undefined) return;
          choice.setActive(id);
          choice.choose([id]);
        }}
        pictureOf={(id) => choice.rowOf(id)?.querySelector("[data-picture]")}
        finalFocus={place}
        locale={locale}
      />
    </Card>
  );
}

function Waiting() {
  return (
    <div aria-busy="true" className="grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-1 p-3 @xl:grid-cols-[repeat(auto-fill,minmax(8.25rem,1fr))]">
      <span role="status" className="sr-only">
        Loading
      </span>
      {Array.from({ length: 10 }, (_, index) => (
        <div key={index} className="grid justify-items-center gap-2.5 px-2 pt-4 pb-3">
          <Skeleton className="h-18 w-20 rounded-lg" />
          <Skeleton className="h-3.5 w-20" />
        </div>
      ))}
    </div>
  );
}

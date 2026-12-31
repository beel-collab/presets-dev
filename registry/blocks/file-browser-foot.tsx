import { Button } from "@/components/presets/button";
import { count, type Note } from "@/components/presets/file-browser-state";
import { formatSize } from "@/components/presets/upload-queue";
import { cn } from "@/lib/utils";

export const icons = {
  tiles: "M5 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM15 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM5 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1ZM15 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1Z",
  list: "M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11",
  plus: "M12 5v14M5 12h14",
  upload: "M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3M12 15V4M8 8l4-4 4 4",
  folder: "M3.5 17.5v-11A1.5 1.5 0 0 1 5 5h4l2.5 2.5H19A1.5 1.5 0 0 1 20.5 9v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z",
  move: "M3.5 11V6.5A1.5 1.5 0 0 1 5 5h4l2.5 2.5H19A1.5 1.5 0 0 1 20.5 9v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5V16M3 13.5h10m-3-3 3 3-3 3",
  pen: "M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z",
  bin: "M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M10 11v5M14 11v5",
  close: "M18 6 6 18M6 6l12 12",
};

export function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export interface FileBrowserFootProps {
  /** What it says when nothing is going on. */
  summary: string;
  chosen: string[];
  /** Of all chosen files together, in bytes. */
  size: number;
  note?: Note;
  /** Files here that did not arrive. */
  failed: string[];
  /** What happens when people let go now. */
  drag?: string;
  locale: string;
  onMove: () => void;
  onRename: () => void;
  onDelete: () => void;
  onClear: () => void;
  onUndo: () => void;
  onRetry: (ids: string[]) => void;
}

/** The line at the bottom. It says what is here, what is chosen and what to do with it, or what just happened and how to undo it. */
export function FileBrowserFoot({ summary, chosen, size, note, failed, drag, locale, onMove, onRename, onDelete, onClear, onUndo, onRetry }: FileBrowserFootProps) {
  const hasChosen = chosen.length > 0 && !drag;
  const problem = failed.length > 0 ? `${count(failed.length, "file")} not added` : undefined;
  const action = "@max-lg:size-9 @max-lg:px-0 pointer-coarse:h-11 @max-lg:pointer-coarse:size-11";
  return (
    <div className="flex min-h-12 items-center gap-1.5 border-t py-1 pr-2 pl-4 pointer-coarse:min-h-16">
      <p role="status" className="min-w-0 flex-1 truncate tabular-nums">
        {drag ??
          (hasChosen ? (
            <>
              <span className="font-medium">{chosen.length} chosen</span>
              {size > 0 && <span className="text-muted-foreground @max-md:hidden">, {formatSize(size, locale)}</span>}
            </>
          ) : problem || note?.isProblem ? (
            <span className="text-destructive">{problem ?? note?.text}</span>
          ) : (
            <span className="text-muted-foreground">{note?.text ?? summary}</span>
          ))}
      </p>
      {hasChosen ? (
        <>
          <Button variant="secondary" size="sm" onClick={onMove} className={action}>
            <Icon path={icons.move} />
            <span className="@max-lg:sr-only">Move to</span>
          </Button>
          {chosen.length === 1 && (
            <Button variant="secondary" size="sm" onClick={onRename} className={action}>
              <Icon path={icons.pen} />
              <span className="@max-lg:sr-only">Rename</span>
            </Button>
          )}
          <Button variant="destructive" size="sm" onClick={onDelete} className={action}>
            <Icon path={icons.bin} />
            <span className="@max-lg:sr-only">Delete</span>
          </Button>
          <Button variant="ghost" size="icon" aria-label="Choose nothing" onClick={onClear} className="text-muted-foreground pointer-coarse:size-11">
            <Icon path={icons.close} />
          </Button>
        </>
      ) : drag ? null : failed.length > 0 ? (
        <Button variant="secondary" size="sm" onClick={() => onRetry(failed)} className="mr-1 pointer-coarse:h-11">
          Try again
        </Button>
      ) : (
        note?.undo && (
          <Button variant="secondary" size="sm" onClick={onUndo} className="mr-1 pointer-coarse:h-11">
            Undo
          </Button>
        )
      )}
    </div>
  );
}

"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { CodeReviewBar } from "@/components/presets/code-review-bar";
import { FileView } from "@/components/presets/code-review-file";
import { FileList } from "@/components/presets/code-review-files";
import { boxSelector, Finish } from "@/components/presets/code-review-finish";
import type { Picked } from "@/components/presets/code-review-pick";
import { useReview } from "@/components/presets/code-review-state";
import { type ChangeRequest, count, openCount, type OutgoingReview, type ReviewFile, type ReviewPerson, type ReviewPlace, type ReviewThread, type ReviewUpdate } from "@/components/presets/code-review-types";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface CodeReviewProps {
  /** Leave out change, files or threads while you load them. */
  change?: ChangeRequest;
  files?: ReviewFile[];
  /** Comments that are already sent. New ones from the server can come in at any time. */
  threads?: ReviewThread[];
  /** Who is looking at it. */
  viewer: ReviewPerson;
  /** Shows the button that puts a suggestion in the code. For the author, and others who may change the branch. */
  canApply?: boolean;
  /** Sends the whole review. Return a promise. When it fails, everything stays here to send again. */
  onSend: (review: OutgoingReview) => unknown;
  /** Saves what counts at once: viewed, resolved, a changed comment and an applied suggestion. When it fails, it goes back. */
  onUpdate: (update: ReviewUpdate) => unknown;
  loading?: boolean;
  locale?: string;
  /** Set [--top:4rem] when something sticks to the top of your page. */
  className?: string;
}

const root = "@container w-full text-foreground [--top:0px]";
// The same ones each time, so nothing is worked out again while you load.
const noFiles: ReviewFile[] = [];
const noThreads: ReviewThread[] = [];
const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** One person reads the change of another. Comments wait as a draft, and go out together with a yes or a no. */
export function CodeReview({
  change,
  files: givenFiles = noFiles,
  threads: givenThreads = noThreads,
  viewer,
  canApply = true,
  onSend,
  onUpdate,
  loading: isLoading = false,
  locale = "en-US",
  className,
}: CodeReviewProps) {
  const loading = isLoading || !change || givenFiles === noFiles || givenThreads === noThreads;
  const box = useRef<HTMLElement>(null);
  /** Where the keys start to look for the next comment. */
  const place = useRef<Element>(null);
  /** The page moves by itself, so what scrolls by does not count. */
  const jump = useRef<ReturnType<typeof setTimeout>>(undefined);
  const review = useReview({ files: givenFiles, threads: givenThreads, viewer, onSend, onUpdate });
  const { files, threads, verdict } = review;
  const [wanted, setCurrent] = useState(files[0]?.path);
  const [folds, setFolds] = useState<Record<string, boolean>>({});
  const [picked, setPicked] = useState<Picked>();
  const [panel, setPanel] = useState<"files" | "finish">();
  const [said, setSaid] = useState("");

  const at = Math.max(files.findIndex(({ path }) => path === wanted), 0);
  const current = files[at];
  const open = openCount(threads);
  const reviews = [...(change?.reviews ?? []).filter(({ person }) => !verdict || verdict === "comment" || person.id !== viewer.id), ...(verdict && verdict !== "comment" ? [{ person: viewer, verdict }] : [])];

  // The list shows which file is on the screen.
  const paths = files.map(({ path }) => path).join("\n");
  useEffect(() => {
    if (loading) return;
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) seen[isIntersecting ? "add" : "delete"]((target as HTMLElement).dataset.file!);
        const first = paths.split("\n").find((path) => seen.has(path));
        if (first && jump.current === undefined) setCurrent(first);
      },
      { rootMargin: "-20% 0px -75% 0px" },
    );
    box.current?.querySelectorAll("[data-file]").forEach((file) => observer.observe(file));
    return () => {
      observer.disconnect();
      clearTimeout(jump.current);
      jump.current = undefined;
    };
  }, [paths, loading]);

  function jumpTo(path: string) {
    clearTimeout(jump.current);
    jump.current = setTimeout(() => (jump.current = undefined), 500);
    setCurrent(path);
  }

  /** Opens the file of something, and goes there. */
  function show(selector: string) {
    const find = () => box.current?.querySelector<HTMLElement>(selector);
    const path = find()?.closest<HTMLElement>("[data-file]")?.dataset.file;
    if (!path) return;
    jumpTo(path);
    setFolds((old) => ({ ...old, [path]: false }));
    setPanel(undefined);
    // Two frames: the file is open by then, and a panel has given the focus back.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const target = find();
        target?.focus({ preventScroll: true });
        // A long thread starts at the top, so people see what it is about.
        target?.scrollIntoView({ block: target.offsetHeight > innerHeight * 0.7 ? "start" : "center" });
      }),
    );
  }

  function goToFile(index: number) {
    const next = (index + files.length) % files.length;
    const { path } = files[next];
    const file = box.current?.querySelector(`[data-file="${CSS.escape(path)}"]`);
    jumpTo(path);
    setPicked(undefined);
    setPanel(undefined);
    setSaid(`File ${next + 1} of ${files.length}`);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        file?.querySelector<HTMLElement>("[data-title]")?.focus({ preventScroll: true });
        file?.scrollIntoView({ block: "start", behavior: "instant" });
      }),
    );
  }

  function goToComment(direction: 1 | -1) {
    const found = [...(box.current?.querySelectorAll<HTMLElement>("[data-thread][data-open]") ?? [])];
    if (found.length === 0) return setSaid("No open comments");
    const from = place.current?.isConnected ? place.current : null;
    const isAfter = (item: Element) => !from || (item !== from && Boolean(from.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING) && !item.contains(from));
    const isBefore = (item: Element) => from !== null && item !== from && Boolean(from.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_PRECEDING) && !item.contains(from);
    const next = direction === 1 ? (found.find(isAfter) ?? found[0]) : (found.findLast(isBefore) ?? found[found.length - 1]);
    setSaid(`Comment ${found.indexOf(next) + 1} of ${found.length}`);
    show(`[data-thread="${CSS.escape(next.dataset.thread!)}"]`);
  }

  function view(file: ReviewFile) {
    const section = box.current?.querySelector(`[data-file="${CSS.escape(file.path)}"]`);
    // From here on the fold follows the mark.
    setFolds((old) => ({ ...old, [file.path]: !file.viewed }));
    review.view(file);
    // Folding a long file must not leave people far down the page.
    if (!file.viewed && section && section.getBoundingClientRect().top < 0) requestAnimationFrame(() => section.scrollIntoView({ block: "start", behavior: isStill() ? "instant" : "auto" }));
  }

  function write(target: ReviewPlace) {
    const { path, side, from, to } = target;
    const key = review.write({ path, side, from, to });
    setPicked(undefined);
    // Opening a box puts the focus in it. When it was open already, go there.
    if (review.writing[key]) show(boxSelector(key));
  }

  function handleKeyDown(event: KeyboardEvent) {
    const target = event.target as Element;
    // Keys pressed in a panel also arrive here.
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.metaKey || event.ctrlKey || event.altKey) return;
    if (!box.current?.contains(target) || target.matches("input:not([type=checkbox]), textarea") || !current) return;
    const step = event.shiftKey ? -1 : 1;
    const key = event.key.toLowerCase();
    if (key === "n") goToComment(step);
    else if (key === "f") goToFile(at + step);
    else if (key === "v" && !event.repeat) view(current);
    else return;
    event.preventDefault();
  }

  if (loading) return <Loading className={cn(root, className)} />;

  const list = { review, current: current?.path, onGo: (path: string) => goToFile(files.findIndex((file) => file.path === path)) };

  return (
    <section
      ref={box}
      data-slot="code-review"
      aria-label={`Review of ${change.title}`}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onFocus={(event) => {
        const near = event.target.closest("[data-thread], [data-line], [data-title], [data-file]");
        if (near) place.current = near;
      }}
      className={cn(root, "outline-none", className)}
    >
      <div className="overflow-clip rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-card-foreground">
        <header className="border-b px-4 py-4 @2xl:px-5 @2xl:py-5">
          <h2 className="text-xl leading-snug font-semibold tracking-tight text-pretty wrap-anywhere">
            {change.title} <span className="font-normal text-muted-foreground">#{change.id}</span>
          </h2>
          {change.text && <p className="mt-1.5 max-w-2xl text-sm text-pretty text-muted-foreground">{change.text}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
            <span className="flex min-w-0 items-center gap-2">
              <Avatar name={change.author.name} src={change.author.src} size="sm" aria-hidden="true" />
              <span className="truncate font-medium text-foreground">{change.author.name}</span>
            </span>
            <span className="min-w-0 rounded-sm bg-muted px-2 py-1 font-mono text-xs wrap-anywhere">
              {change.branch}
              <span aria-hidden="true" className="px-1.5">
                →
              </span>
              <span className="sr-only"> into </span>
              {change.into}
            </span>
            <Badge variant={open ? "blue" : "secondary"} className="tabular-nums">
              {open ? `${count(open, "comment")} open` : "No open comments"}
            </Badge>
            {reviews.map(({ person, verdict }) => (
              <Badge key={person.id} variant={{ comment: "secondary" as const, approve: "green" as const, changes: "orange" as const }[verdict]}>
                {person.id === viewer.id ? "You" : person.name} {{ comment: "commented", approve: "approved", changes: "asked for changes" }[verdict]}
              </Badge>
            ))}
          </div>
        </header>

        {files.length === 0 ? (
          <EmptyState art={null} title="No file changed" description={`${change.branch} has the same code as ${change.into}.`} />
        ) : (
          <div className="@2xl:grid @2xl:grid-cols-[12rem_minmax(0,1fr)]">
            <nav aria-label="Changed files" className="hidden border-r @2xl:block">
              <div className="sticky top-(--top) max-h-[calc(100dvh-var(--top))] overflow-y-auto p-2 pt-4">
                <FileList title="Files" {...list} />
              </div>
            </nav>
            <div className="min-w-0">
              {files.map((file, index) => (
                <FileView
                  key={file.path}
                  file={file}
                  review={review}
                  isCurrent={index === at}
                  isFolded={folds[file.path] ?? Boolean(file.viewed)}
                  onFold={() => setFolds({ ...folds, [file.path]: !(folds[file.path] ?? file.viewed) })}
                  onView={() => view(file)}
                  onNext={files.length > 1 ? () => goToFile(index + 1) : undefined}
                  picked={picked?.path === file.path ? picked : undefined}
                  onPick={setPicked}
                  onWrite={write}
                  canApply={canApply}
                  locale={locale}
                />
              ))}
              <CodeReviewBar
                review={review}
                picked={picked}
                onWrite={write}
                onClear={() => setPicked(undefined)}
                position={`${at + 1} of ${files.length}`}
                open={open}
                onFiles={() => setPanel("files")}
                onNextFile={files.length > 1 ? () => goToFile(at + 1) : undefined}
                onNextComment={() => goToComment(1)}
                onFinish={() => setPanel("finish")}
              />
            </div>
          </div>
        )}
      </div>

      <Drawer open={panel === "files"} onOpenChange={(next) => setPanel(next ? "files" : undefined)} snapPoints={[1]}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Changed files</DrawerTitle>
          </DrawerHeader>
          <DrawerBody className="px-3">
            <FileList {...list} />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
      <Finish open={panel === "finish"} onOpenChange={(next) => setPanel(next ? "finish" : undefined)} review={review} author={change.author} onShow={show} />
      <p role="status" className="sr-only">
        {said}
      </p>
    </section>
  );
}

function Loading({ className }: { className: string }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">Loading</span>
      <div className="rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
        <div className="flex flex-col gap-3 border-b p-4">
          <Skeleton className="h-5 w-3/5" />
          <Skeleton className="h-3 w-2/5" />
        </div>
        <div className="flex flex-col gap-3 p-4">
          {[62, 78, 40, 55, 70, 34, 48].map((width) => (
            <Skeleton key={width} className="h-3" style={{ width: `${width}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

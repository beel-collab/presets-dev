"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { type ChangeAnswer, SmoothHeight, TextChange } from "@/components/presets/ai-text-change";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface PageBlock {
  id: string;
  kind: "title" | "heading" | "text";
  text: string;
}

export interface PageChange {
  id: string;
  /** The id of the block it changes. */
  block: string;
  before: string;
  after: string;
  answer?: ChangeAnswer;
}

/** Words people chose in the page to ask about. */
export interface Passage {
  block: string;
  text: string;
}

interface PageTextProps {
  root: RefObject<HTMLDivElement | null>;
  blocks: PageBlock[];
  changes: PageChange[];
  onAsk: (passage: Passage) => void;
  onAnswer: (change: PageChange, answer: ChangeAnswer) => void;
}

const looks = {
  title: "text-3xl font-semibold tracking-tight text-balance",
  heading: "mt-6 text-lg font-semibold",
  text: "leading-[1.75] text-pretty",
};

/** The page itself. People select words to ask about them, and answer each change where it stands. */
export function PageText({ root, blocks, changes, onAsk, onAnswer }: PageTextProps) {
  const { chosen, clear } = useChosenText(root);
  const open = changes.filter(({ answer }) => !answer);

  return (
    <div ref={root} tabIndex={-1} className="relative mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 pt-6 pb-12 @4xl:pb-32 outline-none @3xl:px-12 @3xl:pt-14">
      <style href="ai-side-panel" precedence="default">
        {"::highlight(asked-passage) { background-color: var(--chosen) }"}
      </style>
      {blocks.map(({ id, kind, text }) => {
        const Tag = kind === "title" ? "h1" : kind === "heading" ? "h2" : "p";
        // An answered change stays for a moment, so its old words can fade.
        const change = open.find(({ block }) => block === id) ?? changes.findLast((one) => one.block === id && (one.answer === "accepted" ? one.after : one.before) === text);
        const isOpen = change && !change.answer;
        return (
          <div key={id} data-block={id} className="group/block relative">
            {/* The mark at the side shows from far away where something waits. */}
            <span
              aria-hidden="true"
              className={cn("absolute inset-y-1 -left-3 w-1 origin-top rounded-full bg-primary transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none @3xl:-left-5", kind === "heading" && "top-7", !isOpen && "scale-y-0 opacity-0")}
            />
            <SmoothHeight>
              <Tag data-words className={looks[kind]}>
                {change ? <TextChange key={change.id} before={change.before} after={change.after} answer={change.answer} /> : text}
              </Tag>
              {isOpen && (
                <div role="group" aria-label={`Change ${open.indexOf(change) + 1} of ${open.length}`} className="flex gap-1.5 pt-2.5 pb-1 motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0">
                  <Button size="sm" variant="secondary" className="h-7 pointer-coarse:h-9" onClick={() => onAnswer(change, "accepted")}>
                    Accept
                  </Button>
                  <Button size="sm" variant="secondary" className="h-7 pointer-coarse:h-9" onClick={() => onAnswer(change, "refused")}>
                    Refuse
                  </Button>
                </div>
              )}
            </SmoothHeight>
            {kind === "text" && !isOpen && (
              // For the keyboard, where selecting words is hard. With a mouse it is a short way to the whole paragraph.
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Ask about “${text.slice(0, 40)}…”`}
                onClick={() => {
                  clear();
                  onAsk({ block: id, text });
                }}
                className="absolute top-0 -right-9 size-7 text-muted-foreground opacity-0 group-hover/block:opacity-100 focus-visible:opacity-100 @max-3xl:-right-1 @max-3xl:bg-background pointer-coarse:pointer-events-none"
              >
                <Icon path={askIcon} />
              </Button>
            )}
          </div>
        );
      })}

      {chosen && (
        <div style={{ left: chosen.left, top: chosen.top }} className="absolute z-10 -translate-x-1/2">
          <Button
            size="sm"
            // Keeps the words selected while the button is pressed.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              onAsk(chosen);
              clear();
            }}
            className={cn("shadow-lg transition-[opacity,translate] duration-150 motion-reduce:transition-none starting:opacity-0", chosen.above ? "-translate-y-full starting:-translate-y-[calc(100%-6px)]" : "starting:-translate-y-1.5")}
          >
            <Icon path={askIcon} />
            Ask about this
          </Button>
        </div>
      )}
    </div>
  );
}

export const askIcon = "M12 3.5 13.9 9a2 2 0 0 0 1.2 1.2l5.4 1.8-5.4 1.8a2 2 0 0 0-1.2 1.2L12 20.5 10.1 15a2 2 0 0 0-1.2-1.2L3.5 12l5.4-1.8A2 2 0 0 0 10.1 9z";

export function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

interface Chosen extends Passage {
  left: number;
  top: number;
  above: boolean;
}

/** The words people select in one block, and where the button for them goes. */
function useChosenText(root: RefObject<HTMLDivElement | null>) {
  const [chosen, setChosen] = useState<Chosen>();
  const pressed = useRef(false);

  useEffect(() => {
    function read() {
      const box = root.current;
      const selection = getSelection();
      const range = selection?.rangeCount ? selection.getRangeAt(0) : undefined;
      const start = range?.startContainer.parentElement?.closest<HTMLElement>("[data-words]");
      const text = selection?.toString().trim() ?? "";
      if (!box || !range || !start || !box.contains(start) || text.length < 2) return setChosen(undefined);
      const place = range.getBoundingClientRect();
      const page = box.getBoundingClientRect();
      // Phones show their own menu above the words, so the button goes below them.
      const above = !matchMedia("(pointer: coarse)").matches && place.top - page.top > 48;
      const left = place.left - page.left + place.width / 2;
      setChosen({
        block: start.closest<HTMLElement>("[data-block]")!.dataset.block!,
        text,
        left: Math.min(Math.max(left, 80), page.width - 80),
        top: (above ? place.top - 8 : place.bottom + 10) - page.top,
        above,
      });
    }
    // While the mouse is down the button would be in the way.
    function change() {
      if (!pressed.current) read();
    }
    function down() {
      pressed.current = matchMedia("(pointer: fine)").matches;
    }
    function up() {
      pressed.current = false;
      setTimeout(read);
    }
    document.addEventListener("selectionchange", change);
    document.addEventListener("pointerdown", down);
    document.addEventListener("pointerup", up);
    return () => {
      document.removeEventListener("selectionchange", change);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
    };
  }, [root]);

  return {
    chosen,
    clear() {
      markPassage(getSelection()?.rangeCount && chosen ? getSelection()!.getRangeAt(0).cloneRange() : undefined);
      getSelection()?.removeAllRanges();
      setChosen(undefined);
    },
  };
}

/** Keeps the words marked while people write their question. Older browsers skip it. */
export function markPassage(range?: Range) {
  if (!("highlights" in CSS)) return;
  if (range) CSS.highlights.set("asked-passage", new Highlight(range));
  else CSS.highlights.delete("asked-passage");
}

/** Brings a block into view and lights it up for a moment. */
export function showBlock(root: HTMLElement | null, id: string) {
  const block = root?.querySelector<HTMLElement>(`[data-block="${CSS.escape(id)}"]`);
  const scroller = root?.parentElement;
  if (!block || !scroller) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const place = block.getBoundingClientRect();
  const view = scroller.getBoundingClientRect();
  if (place.top < view.top + 16 || place.bottom > view.bottom - 16) scroller.scrollBy({ top: place.top - view.top - view.height / 4, behavior: still ? "instant" : "smooth" });
  block.animate({ backgroundColor: ["var(--chosen)", "var(--chosen)", "transparent"], boxShadow: ["0 0 0 8px var(--chosen)", "0 0 0 8px var(--chosen)", "0 0 0 8px transparent"], borderRadius: ["4px", "4px"] }, { duration: 1300 });
}

"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type ChangeAnswer = "accepted" | "refused";

export interface TextChangeProps {
  before: string;
  after: string;
  /** Without an answer both texts show. With one, the words that lost fade away and plain text stays. */
  answer?: ChangeAnswer;
  className?: string;
}

/** Shows a change of text in its own place: old words crossed out, new words marked. */
export function TextChange({ before, after, answer, className }: TextChangeProps) {
  const [settled, setSettled] = useState(answer);
  // Undo shows both texts again at once.
  if (!answer && settled) setSettled(undefined);
  useEffect(() => {
    if (!answer) return;
    const timer = setTimeout(() => setSettled(answer), 180);
    return () => clearTimeout(timer);
  }, [answer]);

  if (settled) return <span className={className}>{settled === "accepted" ? after : before}</span>;
  return (
    <span className={cn("[&_:is(ins,del)]:transition-[opacity,background-color,color] [&_:is(ins,del)]:duration-150 motion-reduce:[&_:is(ins,del)]:transition-none", className)}>
      {compareWords(before, after).map(({ kind, text }, index, all) => {
        // The first words of a text have no space before them, but here they can follow old ones. A full stop never has one.
        const gap = index > 0 && all[index - 1].kind === "old" && !/^[\s.,;!?]/.test(text) && " ";
        if (kind === "same")
          return (
            <span key={index}>
              {gap}
              {text}
            </span>
          );
        // The space between two words stays outside, so the mark is only as wide as its words.
        const [, space, words] = text.match(/^(\s*)([^]*)$/)!;
        const lost = answer && (answer === "accepted") === (kind === "old");
        return kind === "old" ? (
          <span key={index}>
            {space}
            <del className={cn("rounded-[3px] bg-red-soft/60 box-decoration-clone text-red-ink decoration-red-ink/60", answer && "bg-transparent text-inherit no-underline", lost && "opacity-0")}>{words}</del>
          </span>
        ) : (
          <span key={index}>
            {space || gap}
            <ins className={cn("rounded-[3px] bg-green-soft box-decoration-clone px-0.5 text-green-ink no-underline motion-safe:starting:opacity-0", answer && "bg-transparent text-inherit", lost && "opacity-0")}>{words}</ins>
          </span>
        );
      })}
    </span>
  );
}

interface Piece {
  kind: "same" | "old" | "new";
  text: string;
}

// The marks at the end of a word stand alone, so "cellar" and "cellar." are the same word.
const wordsAndStops = /\s*\S+?(?=[.,;!?]*(?:\s|$))|[.,;!?]+/g;

/** Finds which words stayed. One or two lonely words between changes join them, because a choppy text is hard to read. */
export function compareWords(before: string, after: string): Piece[] {
  const [a, b] = [before.match(wordsAndStops) ?? [], after.match(wordsAndStops) ?? []];
  // Very long texts would take too long to compare, so they change as a whole.
  if (a.length * b.length > 1_000_000) return [{ kind: "old", text: before }, { kind: "new", text: after }];
  const same = (i: number, j: number) => a[i].trim() === b[j].trim();
  const width = b.length + 1;
  /** The most words that can stay, from word i of the old text and word j of the new one. */
  const best = new Uint16Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      best[i * width + j] = same(i, j) ? best[(i + 1) * width + j + 1] + 1 : Math.max(best[(i + 1) * width + j], best[i * width + j + 1]);

  const runs: { same: boolean; old: string[]; new: string[] }[] = [];
  function put(isSame: boolean, old: string[], fresh: string[]) {
    const last = runs.at(-1);
    if (last?.same === isSame) {
      last.old.push(...old);
      last.new.push(...fresh);
    } else runs.push({ same: isSame, old, new: fresh });
  }
  let [i, j] = [0, 0];
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && same(i, j)) put(true, [a[i++]], [b[j++]]);
    else if (j >= b.length || (i < a.length && best[(i + 1) * width + j] >= best[i * width + j + 1])) put(false, [a[i++]], []);
    else put(false, [], [b[j++]]);
  }

  const pieces: Piece[] = [];
  for (let at = 0; at < runs.length; at++) {
    const run = runs[at];
    if (run.same) {
      pieces.push({ kind: "same", text: run.new.join("") });
      continue;
    }
    const [old, fresh] = [[...run.old], [...run.new]];
    while (runs[at + 1]?.same && runs[at + 1].old.filter((word) => /[\p{L}\p{N}]/u.test(word)).length <= 2 && runs[at + 2]) {
      old.push(...runs[at + 1].old, ...runs[at + 2].old);
      fresh.push(...runs[at + 1].new, ...runs[at + 2].new);
      at += 2;
    }
    if (old.length) pieces.push({ kind: "old", text: old.join("") });
    if (fresh.length) pieces.push({ kind: "new", text: fresh.join("") });
  }
  // The words are cut without the space after the last one. The text that follows needs it.
  const end = after.match(/\S(\s+)$/)?.[1];
  if (end) pieces.push({ kind: "same", text: end });
  return pieces;
}

/** Lets its height glide when the text inside gets longer or shorter, so what is below moves instead of jumping. */
export function SmoothHeight({ className, children }: { className?: string; children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const content = inner.current!;
    const box = content.parentElement!;
    let last = { width: content.offsetWidth, height: content.offsetHeight };
    let glide: Animation | undefined;
    const observer = new ResizeObserver(() => {
      const now = { width: content.offsetWidth, height: content.offsetHeight };
      const before = last;
      last = now;
      if (now.width !== before.width || now.height === before.height || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // It may still be moving from the change before. Then it goes on from there.
      const from = glide?.playState === "running" ? box.offsetHeight : before.height;
      glide?.cancel();
      glide = box.animate({ height: [`${from}px`, `${now.height}px`], overflow: ["clip", "clip"] }, { duration: 260, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    });
    observer.observe(content);
    return () => {
      observer.disconnect();
      glide?.cancel();
    };
  }, []);
  return (
    <div className={className}>
      <div ref={inner} className="flow-root">
        {children}
      </div>
    </div>
  );
}

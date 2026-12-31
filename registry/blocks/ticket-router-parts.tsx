"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export interface RouterTeam {
  id: string;
  name: string;
}

export interface RouterTicket {
  id: string;
  subject: string;
  text: string;
  /** Who wrote it. */
  from: string;
  /** When it came, in words, such as "9:41 AM". */
  at?: string;
  /** The id of the team the AI chose. null when it was not sure enough, so a person decides. */
  team: string | null;
  /** How sure it was, from 0 to 1. */
  sure: number;
  /** What made it choose, in one sentence. */
  why: string;
  /** The teams it thought about, when it was not sure. */
  guesses?: { team: string; sure: number }[];
  /** A person chose the team. */
  byPerson?: boolean;
}

/** What it learned from a move, in one sentence. */
export interface RouterLesson {
  id: string;
  text: string;
}

const tints = ["bg-blue-soft text-blue-ink", "bg-green-soft text-green-ink", "bg-orange-soft text-orange-ink", "bg-pink-soft text-pink-ink", "bg-teal-soft text-teal-ink", "bg-purple-soft text-purple-ink"];
export const tintOf = (index: number) => tints[index % tints.length];

interface TeamColumnProps {
  name: string;
  tint: string;
  tickets: RouterTicket[];
  current?: string;
  /** Tickets that a person just moved. */
  moved: string[];
  onOpen: (id: string) => void;
  percent: (share: number) => string;
  /** Said when there is nothing. */
  empty: string;
}

/** More than this, and one team would push the others away. */
const few = 4;

export function TeamColumn({ name, tint, tickets, current, moved, onOpen, percent, empty }: TeamColumnProps) {
  const [all, setAll] = useState(false);
  const shown = all || tickets.length <= few + 1 ? tickets : tickets.filter(({ id }, index) => index < few || id === current);
  return (
    <section aria-label={name} className="min-w-0">
      <h3 className="flex items-center gap-2 px-1 font-semibold">
        <span className="min-w-0 truncate">{name}</span>
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium tabular-nums", tint)}>{tickets.length}</span>
      </h3>
      <ul className="mt-2.5 flex flex-col gap-2">
        {shown.map(({ id, subject, from, sure, byPerson }) => (
          <li key={id} data-ticket={id} className="relative transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
            <button
              type="button"
              aria-current={id === current || undefined}
              onClick={() => onOpen(id)}
              className="w-full cursor-pointer rounded-lg border bg-card px-3 py-2.5 text-start outline-ring transition-[border-color,box-shadow] hover:border-ring/40 focus-visible:outline-2 focus-visible:outline-offset-2 aria-current:border-foreground aria-current:shadow-sm motion-reduce:transition-none"
            >
              <span className="line-clamp-2 leading-5 font-medium wrap-anywhere">{subject}</span>
              <span className="mt-1 flex justify-between gap-2 text-xs text-muted-foreground tabular-nums">
                <span className="truncate">{from}</span>
                {byPerson || moved.includes(id) ? (
                  <span className="shrink-0">By a person</span>
                ) : (
                  <span className="shrink-0">{`${percent(sure)} sure`}</span>
                )}
              </span>
            </button>
          </li>
        ))}
        {tickets.length === 0 && <li className="rounded-lg border border-dashed border-input px-3 py-4 text-center text-xs text-pretty text-muted-foreground">{empty}</li>}
      </ul>
      {shown.length < tickets.length && (
        <button type="button" onClick={() => setAll(true)} className="mt-1 min-h-8 w-full cursor-pointer rounded-md text-xs font-medium text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2">
          {tickets.length - shown.length} more
          <span className="sr-only"> for {name}</span>
        </button>
      )}
    </section>
  );
}

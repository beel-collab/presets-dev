"use client";

import { type ReactNode, useId, useState } from "react";
import { useFold } from "@/components/presets/use-fold";
import { cn } from "@/lib/utils";

export interface Topic {
  id: string;
  /** On the button people choose it with. */
  label: string;
  tint: "green" | "orange" | "blue";
  /** The small sign beside it in the letter, as an SVG path on a 24 grid. */
  icon: string;
}

export interface Issue {
  /** Such as No. 48. */
  name: string;
  date: string;
  greeting: string;
  /** What this issue says about each topic, by its id. A topic it does not have is left out. */
  parts: Partial<Record<string, { title: string; /** The first paragraph always shows, the others after a press. */ text: string[]; minutes: number }>>;
  /** The address of the picture on the stamp. */
  stamp?: string;
  /** Who signs it. */
  from: string;
}

export interface Rhythm {
  id: string;
  label: string;
  /** The day of the next letter. Work it out on your server. */
  next: string;
  /** A real letter you sent, so people know what they get. */
  issue: Issue;
}

const tints = { green: "bg-green-soft text-green-ink", orange: "bg-orange-soft text-orange-ink", blue: "bg-blue-soft text-blue-ink" };

export interface LetterProps {
  rhythm: Rhythm;
  topics: Topic[];
  chosen: string[];
  /** The address people type. It shows on the letter. */
  to: string;
  /** Puts a postmark on the stamp. */
  posted: boolean;
}

/** A real letter, with only the parts people chose. */
export function Letter({ rhythm, topics, chosen, to, posted }: LetterProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { issue } = rhythm;
  const parts = topics.filter((topic) => chosen.includes(topic.id) && issue.parts[topic.id]);
  const minutes = parts.reduce((sum, topic) => sum + (issue.parts[topic.id]?.minutes ?? 0), 0);
  return (
    <article aria-labelledby={id} className="w-full overflow-hidden rounded-2xl bg-card text-card-foreground shadow-(--shadow-popup)">
      <div className="relative px-4 pt-4 pb-5 @lg:px-6 @lg:pt-6 @lg:pb-6">
        <Stamp posted={posted} picture={issue.stamp} />
        <div key={rhythm.id} className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
          <h3 id={id} className="pr-22 text-lg leading-6 font-semibold text-balance">
            {issue.name}
          </h3>
          <p className="mt-0.5 pr-22 text-sm text-muted-foreground">
            {issue.date}
            {minutes > 0 && `, ${minutes}\u00a0min\u00a0read`}
          </p>
          <p className="mt-5 truncate text-sm @md:mt-3 @md:pr-28">
            <span className="text-muted-foreground">To </span>
            <span className="font-medium">{to.trim() || "you"}</span>
          </p>
          <p className="mt-5 max-w-prose text-pretty">{issue.greeting}</p>
          <div>
            {topics.map((topic) => (
              <Part key={topic.id} open={parts.includes(topic)}>
                <div className="flex gap-3.5 pt-4">
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", tints[topic.tint])}>
                    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={topic.icon} />
                    </svg>
                  </span>
                  <div className="min-w-0 max-w-prose flex-1">
                    <h4 className="text-base leading-6 font-semibold text-balance">{issue.parts[topic.id]?.title}</h4>
                    <p className="mt-1 text-sm leading-6 text-pretty">{issue.parts[topic.id]?.text[0]}</p>
                    <Part open={open}>
                      {issue.parts[topic.id]?.text.slice(1).map((text) => (
                        <p key={text} className="pt-3 text-sm leading-6 text-pretty">
                          {text}
                        </p>
                      ))}
                    </Part>
                  </div>
                </div>
              </Part>
            ))}
            <Part open={parts.length === 0}>
              <p className="mt-5 rounded-xl bg-muted px-4 py-5 text-center text-sm text-muted-foreground">Nothing in it yet. Choose what you want to read.</p>
            </Part>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">{issue.from}</p>
            {parts.length > 0 && (
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="-my-1.5 cursor-pointer rounded-sm py-1.5 text-sm font-medium underline decoration-foreground/30 underline-offset-4 outline-ring hover:decoration-foreground focus-visible:outline-2"
              >
                {open ? "Show less" : "Read the whole letter"}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function Part({ open, children }: { open: boolean; children: ReactNode }) {
  const { ref, present } = useFold(open);
  return present && <div ref={ref}>{children}</div>;
}

function Stamp({ posted, picture }: { posted: boolean; picture?: string }) {
  return (
    <div aria-hidden="true" className="absolute top-5 right-5 @lg:top-7 @lg:right-8">
      {/* The dotted edge has the color of the paper, so it bites into the stamp. */}
      <svg viewBox="0 0 64 76" className="h-19 w-16">
        <rect width="64" height="76" className="fill-yellow-soft" />
        {picture && <image href={picture} width="64" height="76" preserveAspectRatio="xMidYMid slice" />}
        <rect width="64" height="76" className="fill-none stroke-card" strokeWidth="7" strokeLinecap="round" strokeDasharray="0 9.33" />
      </svg>
      <svg
        viewBox="0 0 96 56"
        className={cn(
          "absolute top-9 -left-6 w-20 -rotate-8 @md:-left-12 @md:w-24 text-foreground/75 transition-[opacity,scale] duration-250 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
          posted ? "scale-100 opacity-100" : "scale-150 opacity-0",
        )}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="28" cy="28" r="24" />
        <circle cx="28" cy="28" r="15" />
        <path d="m21 28.5 5 5 9.5-11" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M54 16c7-5 12 5 19 0s12 5 19 0M56 28c7-5 11 5 18 0s11 5 18 0M54 40c7-5 12 5 19 0s12 5 19 0" strokeLinecap="round" />
      </svg>
    </div>
  );
}

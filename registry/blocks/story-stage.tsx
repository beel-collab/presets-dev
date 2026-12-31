"use client";

import { Tabs } from "@base-ui/react/tabs";
import { type CSSProperties, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

const tones = {
  blue: "bg-blue-soft/60 text-blue-ink",
  green: "bg-green-soft/60 text-green-ink",
  purple: "bg-purple-soft/60 text-purple-ink",
  orange: "bg-orange-soft/60 text-orange-ink",
};
const order = Object.keys(tones) as (keyof typeof tones)[];

export interface Story {
  company: string;
  /** A few words about the company, such as "Animal clinic". */
  kind?: string;
  /** Without quotation marks. */
  quote: string;
  person: string;
  role: string;
  /** The address of a square picture of the person. */
  photo?: string;
  /** One number that changed. The bars are drawn from it, for less and for more. */
  measure: { label: string; unit: string; before: number; now: number };
  /** The colors take turns if you leave it out. */
  tone?: keyof typeof tones;
}

export interface StoryStageProps {
  /** Real customers, used with permission. */
  stories: Story[];
  title: string;
}

/** The space between two stories, seen only during a swipe. The same as gap-10. */
const gap = 40;

/** How far the row scrolls from one story to the next. */
const step = (stage: HTMLElement) => (stage.firstElementChild as HTMLElement).offsetWidth + gap;

export function StoryStage({ stories, title }: StoryStageProps) {
  const [chosen, setIndex] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  // The list can get shorter while the last story is open.
  const index = Math.min(chosen, Math.max(stories.length - 1, 0));
  const next = (index + 1) % stories.length;

  /** For the names and the button. A swipe scrolls by itself. */
  function goTo(to: number) {
    const element = stage.current;
    if (!element || to === index) return;
    element.scrollTo({ left: to * step(element), behavior: "instant" });
    setIndex(to);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.children[to].firstElementChild?.animate(
      [{ opacity: 0, translate: `${to > index ? 32 : -32}px 0` }, { opacity: 1, translate: "0 0" }],
      { duration: 350, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
  }

  if (stories.length === 0) return null;

  return (
    <section aria-labelledby="story-stage-title" className="@container w-full px-4 py-16 @3xl:py-20">
      <Tabs.Root value={index} onValueChange={(value: number) => goTo(value)} className="mx-auto max-w-6xl">
        <h2 id="story-stage-title" className="max-w-xl text-3xl font-semibold tracking-tight text-balance @3xl:text-[2.625rem] @3xl:leading-[1.15]">
          {title}
        </h2>

        <Tabs.List
          activateOnFocus
          aria-label="Customers"
          className="relative mt-10 flex overflow-x-auto motion-safe:scroll-smooth border-b [scrollbar-width:none] @max-3xl:-mx-4 @max-3xl:mask-r-from-[calc(100%-3.5rem)] @max-3xl:pr-10 @max-3xl:pl-4"
        >
          {stories.map(({ company, kind }, position) => (
            <Tabs.Tab
              key={company}
              value={position}
              ref={(tab) => {
                // On a phone the row of names is wider than the screen, so the chosen one comes into view.
                const row = tab?.parentElement;
                if (row && position === index) row.scrollTo({ left: tab.offsetLeft - 16 });
              }}
              className="shrink-0 cursor-pointer rounded-t-md py-4 pr-8 text-left text-sm whitespace-nowrap text-muted-foreground outline-ring transition-colors select-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 data-active:text-foreground @3xl:flex-1"
            >
              <span className="block text-base font-semibold">{company}</span>
              {kind && <span className="block text-muted-foreground">{kind}</span>}
            </Tabs.Tab>
          ))}
          <Tabs.Indicator className="absolute bottom-0 left-0 h-0.5 w-[calc(var(--active-tab-width)-2rem)] translate-x-(--active-tab-left) bg-primary transition-[translate,width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none" />
        </Tabs.List>

        {/* All stories lie next to each other, so the height never jumps and a finger can pull the next one in. On a phone they slide over the whole width. */}
        <div
          ref={stage}
          onScroll={({ currentTarget }) => setIndex(Math.round(currentTarget.scrollLeft / step(currentTarget)))}
          className="flex snap-x snap-mandatory gap-10 overflow-x-auto overscroll-x-contain [scrollbar-width:none] @max-3xl:-mx-4 @max-3xl:scroll-px-4 @max-3xl:px-4"
        >
          {stories.map((story, position) => (
            <Tabs.Panel
              key={story.company}
              value={position}
              keepMounted
              hidden={false}
              className="w-full shrink-0 snap-start snap-always rounded-md py-8 outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2 @3xl:py-12"
            >
              <StoryPanel {...story} tone={story.tone ?? order[position % order.length]} isActive={position === index} />
            </Tabs.Panel>
          ))}
        </div>

        {stories.length > 1 && (
          <div className="flex items-center justify-between gap-4 text-sm">
            <p role="status" className="text-muted-foreground tabular-nums">
              {index + 1} of {stories.length}
              <span className="sr-only">, {stories[index].company}</span>
            </p>
            <Button variant="secondary" onClick={() => goTo(next)} className="min-w-0 pointer-coarse:h-11">
              <span className="truncate">Next: {stories[next].company}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Button>
          </div>
        )}
      </Tabs.Root>
    </section>
  );
}

function StoryPanel({ quote, person, role, photo, measure, tone, isActive }: Story & { tone: keyof typeof tones; isActive: boolean }) {
  return (
    <div className="grid h-full content-between gap-10 @3xl:grid-cols-[3fr_2fr] @3xl:gap-16">
      <figure className="flex flex-col justify-between gap-8">
        <blockquote className="text-2xl leading-9 font-medium tracking-tight text-pretty @3xl:text-3xl @3xl:leading-[1.35]">
          <p>“{quote}”</p>
        </blockquote>
        <figcaption className="flex items-center gap-3 text-sm">
          <Avatar name={person} src={photo} aria-hidden="true" />
          <span>
            <span className="block font-semibold">{person}</span>
            <span className="block text-muted-foreground">{role}</span>
          </span>
        </figcaption>
      </figure>
      <Measure {...measure} tint={tones[tone]} isActive={isActive} />
    </div>
  );
}

/** Two bars at the same scale. The lower one starts as long as the upper one and changes when its story opens. */
function Measure({ label, unit, before, now, tint, isActive }: Story["measure"] & { tint: string; isActive: boolean }) {
  const most = Math.max(before, now) || 1;
  /** Each bar has the full width and is pushed out on the left, so its right end stays round. */
  const hide = (value: number) => `${(value / most - 1) * 100}%`;

  return (
    <div className={cn("flex flex-col justify-center rounded-3xl p-7 @3xl:p-9", tint)}>
      <p className="text-base font-semibold text-balance">{label}</p>
      {[
        { name: "Before", value: before },
        { name: "Now", value: now },
      ].map(({ name, value }, position) => (
        <div key={name} className="mt-7">
          <p className="flex items-baseline gap-2 text-sm">
            <span className={cn("leading-none font-semibold tracking-tight tabular-nums", position === 0 ? "text-3xl" : "text-5xl")}>{value}</span>
            <span>
              {unit} {name.toLowerCase()}
            </span>
          </p>
          <div aria-hidden="true" className="mt-3 h-3 overflow-hidden rounded-full">
            <div
              className={cn(
                "h-full rounded-full",
                position === 0
                  ? "translate-x-(--before) bg-current/25"
                  : "translate-x-(--before) bg-current transition-[translate] delay-150 duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none [@media(scripting:none)]:translate-x-(--now)",
                position === 1 && isActive && "translate-x-(--now)",
              )}
              style={{ "--before": hide(before), "--now": hide(now) } as CSSProperties}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

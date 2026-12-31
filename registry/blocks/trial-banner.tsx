"use client";

import { useId, useState } from "react";
import { dayWriter } from "@/components/presets/billing-money";
import { buttonVariants } from "@/components/presets/button-variants";
import { TrialCard, TrialNote, type TrialStep } from "@/components/presets/trial-banner-cards";
import { dayAfter, readTrial, type Trial, type TrialStage } from "@/components/presets/trial-banner-days";
import { useFold } from "@/components/presets/use-fold";
import { cn } from "@/lib/utils";

/** What the line says. Write what is true for your product. Say only what is true, and never make the end sound worse than it is. */
function getWords(stage: TrialStage, left: number, end: string, deletedOn: string, things: string): { title: string; note?: string } {
  switch (stage) {
    case "early":
      return { title: `${left} days left in your trial`, note: "Then you can look but not change." };
    case "late":
      return { title: `${left} days left in your trial`, note: `The last one is ${end}.` };
    case "last":
      return { title: "This is the last day of your trial", note: "Everything works until midnight." };
    case "ended":
      return { title: "Your trial is over", note: `Your ${things} are still here. With a plan, you can change them again.` };
    case "leaving":
      return { title: `We delete your ${things} on ${deletedOn}`, note: "Choose a plan to keep them, or download a copy." };
    case "deleted":
      return { title: `Your trial is over, and your ${things} are deleted`, note: "With a plan, you can start again." };
  }
}

/** What happens to the things people made, step by step. */
function getSteps(days: { end: string; next: string; deletedOn: string }, copyHref: string, things: string): TrialStep[] {
  return [
    { day: `Until ${days.end}`, title: "Everything works", text: "You have all of it, the same as with a plan." },
    { day: `From ${days.next}`, title: "You can look, but not change", text: `Your ${things} stay, and your team still sees them.` },
    {
      day: `On ${days.deletedOn}`,
      title: `We delete your ${things}`,
      text: (
        <>
          You can{" "}
          <a href={copyHref} download className="-my-0.5 inline-block rounded-sm py-0.5 font-medium underline underline-offset-4 outline-current focus-visible:outline-2">
            download a copy
          </a>{" "}
          until then.
        </>
      ),
    },
  ];
}

const looks: Record<TrialStage, string> = {
  early: "bg-muted text-foreground",
  late: "bg-yellow-soft text-yellow-ink",
  last: "bg-orange-soft text-orange-ink",
  ended: "bg-blue-soft text-blue-ink",
  leaving: "bg-red-soft text-red-ink",
  deleted: "bg-muted text-foreground",
};

/** After the trial there are no days to show, so a mark says what kind of news it is. */
const marks: Partial<Record<TrialStage, string>> = {
  ended: "M10 9v6M14 9v6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18",
  leaving: "M4 9.5h16M8 3v4M16 3v4M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1M10 13l4 4M14 13l-4 4",
  deleted: "M12 11.5V16M12 8h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18",
};

export interface TrialBannerProps {
  trial: Trial;
  /** A line across the top of the app, a card with all steps for its home page, or a small note for a sidebar. */
  layout?: "line" | "card" | "note";
  /** What people made and lose after the trial, in the plural, such as "projects". */
  things?: string;
  /** The day of today at your company, such as "2026-12-23". Work it out on your server. */
  today: string;
  /** Where people choose a plan. */
  planHref: string;
  /** Where people get a copy of everything they made. */
  copyHref: string;
  /** The stage in which people closed it before. It stays away until the next stage. */
  closedIn?: TrialStage;
  /** Called when people close it. Save the stage, and pass it back as closedIn. */
  onClose?: (stage: TrialStage) => void;
  locale?: string;
  className?: string;
}

export function TrialBanner({ trial, layout = "line", things = "work", today, planHref, copyHref, closedIn, onClose, locale = "en-US", className }: TrialBannerProps) {
  const [closed, setClosed] = useState(closedIn);
  // The stage from outside may come later, such as after loading.
  const [loaded, setLoaded] = useState(closedIn);
  if (loaded !== closedIn) {
    setLoaded(closedIn);
    setClosed(closedIn);
  }
  const [open, setOpen] = useState(false);
  const id = useId();
  const { stage, left, length } = readTrial(trial, today);
  const { ref, present } = useFold<HTMLElement>(closed !== stage);
  if (!present) return null;

  const day = dayWriter(locale);
  const { title, note } = getWords(stage, left, dayWriter(locale, { weekday: "long", month: "long", day: "numeric" })(trial.end), day(trial.deletedOn), things);
  const steps = getSteps({ end: day(trial.end), next: day(dayAfter(trial.end)), deletedOn: day(trial.deletedOn) }, copyHref, things);
  const now = left > 0 ? 0 : 1;
  const showsSteps = stage !== "deleted";
  function close() {
    setClosed(stage);
    onClose?.(stage);
  }

  if (layout !== "line") {
    const Look = layout === "card" ? TrialCard : TrialNote;
    return (
      <section ref={ref} aria-label="Trial" data-stage={stage} className={cn("@container w-full rounded-xl bg-card text-sm shadow-(--shadow-box)", className)}>
        <Look {...{ stage, left, length, title, note, now, planHref }} steps={showsSteps ? steps : []} start={`Started ${day(trial.start)}`} end={`Last day ${day(trial.end)}`} onClose={close} />
      </section>
    );
  }

  return (
    <section
      ref={ref}
      aria-label="Trial"
      data-stage={stage}
      className={cn("@container w-full text-sm transition-colors duration-500 motion-reduce:transition-none", looks[stage], className)}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 py-2 pr-2 pl-4 @3xl:flex @3xl:items-center @3xl:py-1.5">
        <div className="flex min-w-0 items-start gap-3 py-1.5 leading-5 @3xl:flex-1 @3xl:items-center">
          {marks[stage] ? (
            <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={marks[stage]} />
            </svg>
          ) : (
            <Days left={left} length={length} />
          )}
          {/* Read out when the day changes while the page is open. */}
          <p role="status" className="min-w-0 text-pretty wrap-anywhere">
            <span className="font-semibold">{title}</span>
            {note && <span>. {note}</span>}
          </p>
        </div>
        <div className="col-span-2 row-start-2 flex flex-wrap items-center gap-x-1 gap-y-2 pt-1 pb-0.5 @3xl:p-0">
          {/* On a tint, the button has the color of the text. */}
          <a
            href={planHref}
            className={cn(
              buttonVariants({ size: "sm" }),
              "@3xl:order-1 @3xl:ml-1",
              stage !== "early" && "bg-current text-inherit hover:not-data-disabled:bg-current/85",
            )}
          >
            <span className={stage === "early" ? undefined : "text-background"}>Choose a plan</span>
          </a>
          {showsSteps && (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setOpen(!open)}
              className="flex h-8 cursor-pointer items-center gap-1 rounded-(--radius-button) px-2.5 font-medium whitespace-nowrap @3xl:px-2 outline-current transition-colors hover:bg-current/8 focus-visible:outline-2 focus-visible:-outline-offset-1 motion-reduce:transition-none"
            >
              <span className="@max-5xl:hidden">What happens to my data?</span>
              <span className="@5xl:hidden">After the trial</span>
              <svg viewBox="0 0 24 24" className={cn("size-4 transition-[rotate] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", open && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m7 10 5 5 5-5" />
              </svg>
            </button>
          )}
        </div>
        <button
          type="button"
          aria-label={stage === "early" ? "Close until the last days" : "Close"}
          onClick={close}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) outline-current transition-colors hover:bg-current/8 focus-visible:outline-2 focus-visible:-outline-offset-1 motion-reduce:transition-none"
        >
          <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path d="M17 7 7 17M7 7l10 10" />
          </svg>
        </button>
      </div>

      {showsSteps && (
        <div
          id={id}
          inert={!open}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <ol className="grid gap-x-6 gap-y-5 px-4 pt-3 pb-4 @3xl:grid-cols-3">
              {steps.map((step, index) => (
                <li key={index} aria-current={index === now ? "step" : undefined} className="border-t-2 border-current/25 pt-3 aria-[current]:border-current">
                  <p className="flex flex-wrap items-center gap-x-2">
                    {step.day}
                    {index === now && <span className="rounded-full bg-current/12 px-2 text-xs leading-5 font-medium">Now</span>}
                  </p>
                  <p className="mt-1 font-semibold text-pretty">{step.title}</p>
                  <p className="mt-0.5 max-w-prose text-pretty">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}

/** One small bar for each day. The days that are gone are pale. */
function Days({ left, length }: { left: number; length: number }) {
  // More than a month of bars is only noise.
  if (length > 31) return null;
  return (
    <span aria-hidden="true" className="mt-1 flex h-3 shrink-0 gap-0.5 @max-md:hidden @3xl:mt-0">
      {Array.from({ length }, (_, day) => (
        <span key={day} className={cn("h-full rounded-full bg-current transition-opacity duration-500 motion-reduce:transition-none", length > 14 ? "w-0.5" : "w-[3px]", day < length - left && "opacity-20")} />
      ))}
    </span>
  );
}

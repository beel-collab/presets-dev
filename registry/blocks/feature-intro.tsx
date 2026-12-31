"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { after, type Group, type Point, press, type Press } from "@/components/presets/feature-intro-days";
import { type Hand, nameOf, Picker } from "@/components/presets/feature-intro-picture";
import { cn } from "@/lib/utils";

// How long the hand takes, in milliseconds.
const pace = { look: 600, travel: 700, press: 130, rest: 450, read: 2600 };
const lengthOf = ({ presses }: Point) => pace.look + presses.length * (pace.travel + pace.press + pace.rest) + pace.read;

function wait(time: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

export interface FeatureIntroProps {
  title: string;
  text?: ReactNode;
  /** The link above the picture. */
  action?: { label: string; href: string };
  /** Who looks for a day, and which days there are. */
  group: Group;
  /** What the hand shows, one after the other. */
  points: readonly [Point, ...Point[]];
  className?: string;
}

export function FeatureIntro({ title, text, action, group, points, className }: FeatureIntroProps) {
  const titleId = useId();
  const [step, setStep] = useState(0);
  const [plan, setPlan] = useState(() => after(group, points[0]));
  const [hand, setHand] = useState<Hand>({ x: 0, y: 0, isPressing: false, isShown: false });
  const [status, setStatus] = useState<"still" | "showing" | "playing">("still");
  /** People changed something in the picture themselves. */
  const [isTheirs, setIsTheirs] = useState(false);
  const picture = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const run = useRef<AbortController>(null);
  const isPlaying = status === "playing";

  useEffect(() => () => run.current?.abort(), []);

  /** Moves the hand to a control in the picture. */
  function reach(what: Press) {
    const target = picture.current?.querySelector(`[data-target="${nameOf(what)}"]`)?.getBoundingClientRect();
    const box = picture.current?.getBoundingClientRect();
    if (target && box) setHand({ x: target.left - box.left + target.width * 0.55, y: target.top - box.top + target.height * 0.5, isPressing: false, isShown: true });
  }

  /** Shows one point, or this one and all after it. */
  async function show(from: number, all: boolean) {
    run.current?.abort();
    const mine = new AbortController();
    run.current = mine;
    const { signal } = mine;
    const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setIsTheirs(false);
    setStatus(all ? "playing" : "showing");
    try {
      for (const [index, point] of points.entries()) {
        if (index < from) continue;
        setStep(index);
        let now = isStill ? after(group, point) : point.start;
        setPlan(now);
        if (!isStill) {
          await wait(pace.look, signal);
          for (const what of point.presses) {
            reach(what);
            await wait(pace.travel, signal);
            setHand((hand) => ({ ...hand, isPressing: true }));
            await wait(pace.press, signal);
            now = press(group, now, what);
            setPlan(now);
            setHand((hand) => ({ ...hand, isPressing: false }));
            await wait(pace.rest, signal);
          }
          setHand((hand) => ({ ...hand, isShown: false }));
        }
        if (!all) break;
        await wait(isStill ? lengthOf(point) : pace.read, signal);
      }
    } catch {
      // Somebody stopped it, or started something else.
      return;
    }
    setStatus("still");
  }

  function stop() {
    run.current?.abort();
    setStatus("still");
    setHand((hand) => ({ ...hand, isPressing: false, isShown: false }));
  }

  function choose(index: number) {
    show(index, false);
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    // On a phone the points are below the picture.
    picture.current?.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "instant" });
  }

  return (
    <section aria-labelledby={titleId} className={cn("@container w-full px-4 py-12 @3xl:py-20", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <h2 id={titleId} className="text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl @3xl:leading-[1.1]">
            {title}
          </h2>
          {text && <p className="mt-4 max-w-lg text-lg text-pretty text-muted-foreground">{text}</p>}
          {action && (
            <a href={action.href} className={cn(buttonVariants({ size: "lg" }), "mt-7")}>
              {action.label}
            </a>
          )}
        </div>

        <div className="mt-10 rounded-3xl bg-purple-soft/50 p-2.5 @lg:p-6 @3xl:mt-14 @3xl:px-10 @3xl:pt-12 @3xl:pb-6">
          <div className="mx-auto max-w-2xl scroll-mt-20">
            <Picker
              ref={picture}
              group={group}
              plan={plan}
              hand={hand}
              busy={status !== "still"}
              onPress={(what) => {
                stop();
                setPlan((now) => press(group, now, what));
                setIsTheirs(true);
              }}
            />
          </div>
          <div className="mt-4 flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-2 @3xl:mt-8 @3xl:px-0">
            <p className="text-sm text-pretty">{isTheirs ? "It is yours now." : "Try it yourself: press a day"}</p>
            <div className="ml-auto flex gap-2">
              {isTheirs && (
                <Button
                  variant="ghost"
                  className="h-11 hover:not-data-disabled:bg-foreground/10 @3xl:h-8"
                  onClick={() => {
                    flushSync(() => {
                      setPlan(after(group, points[step]));
                      setIsTheirs(false);
                    });
                    button.current?.focus({ preventScroll: true });
                  }}
                >
                  Start over
                </Button>
              )}
              <Button
                ref={button}
                variant="secondary"
                className="h-11 min-w-23 bg-foreground/10 hover:not-data-disabled:bg-foreground/15 @3xl:h-8"
                onClick={() => {
                  if (!isPlaying) return show(0, true);
                  stop();
                  setPlan(after(group, points[step]));
                }}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={isPlaying ? "M8 6h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2" : "M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8a1 1 0 0 0 0-1.6l-10-6.8c-.7-.5-1.6 0-1.6.8"} />
                </svg>
                {isPlaying ? "Stop" : "Play"}
                {!isPlaying && <span className="sr-only">all points</span>}
              </Button>
            </div>
          </div>
        </div>

        <ol className="mt-3 grid grid-cols-1 gap-x-8 @3xl:mt-8 @3xl:grid-cols-3">
          {points.map((point, index) => {
            const isHere = index === step;
            return (
              <li key={point.title} className="group/point relative px-2 py-5 @3xl:px-0 @3xl:py-0">
                <span aria-hidden="true" className="block h-0.75 overflow-hidden rounded-full bg-secondary">
                  {isHere && (
                    // While it plays, the line fills until the next point comes.
                    <span
                      key={status}
                      style={isPlaying ? { transitionDuration: `${lengthOf(point)}ms` } : undefined}
                      className={cn("block size-full origin-left rounded-full bg-primary", isPlaying && "transition-[scale] ease-linear starting:scale-x-0")}
                    />
                  )}
                </span>
                <h3 className="mt-4">
                  <button
                    type="button"
                    aria-current={isHere ? "step" : undefined}
                    onClick={() => choose(index)}
                    className={cn(
                      "cursor-pointer text-left text-lg leading-7 font-semibold text-balance outline-none after:absolute after:-inset-x-2 after:inset-y-0 after:rounded-xl after:outline-ring focus-visible:after:outline-2 @3xl:after:-inset-3",
                      !isHere && "text-muted-foreground transition-colors group-hover/point:text-foreground",
                    )}
                  >
                    {point.title}
                  </button>
                </h3>
                <p className="mt-1.5 max-w-md text-base leading-7 text-pretty text-muted-foreground">{point.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

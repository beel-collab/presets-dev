"use client";

import { type ReactNode, useRef, useState } from "react";
import { dayWriter, moneyWriter } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { Card } from "@/components/presets/card";
import { ChipGroup } from "@/components/presets/chip-group";
import { RadioCard, RadioCards } from "@/components/presets/radio-cards";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface PlanToCancel {
  name: string;
  /** With tax, in the smallest unit, such as cents. */
  price: number;
  period: "month" | "year";
  /** The last day that is paid, such as "2027-01-09". */
  paidUntil: string;
  /** The day their data is deleted. */
  deletedOn: string;
  /** The day a pause ends by itself. Without it, there is no offer to pause. */
  pausedUntil?: string;
  /** Where people get a copy of everything they made. */
  copyHref: string;
  /** What works in a pause, such as "Your 3 galleries stay online, but you cannot add photos." */
  inPause?: string;
  /** What stops when the plan ends, such as "Your 3 galleries go offline." */
  afterEnd: string;
  /** What is deleted, such as "2,140 photos". */
  deletes: string;
}

type Way = "cancel" | "pause";
/** How well the product works after a step: all of it, some of it, or not at all. */
type Works = "all" | "some" | "none";

interface Step {
  day: string;
  title: string;
  text: ReactNode;
  then: Works;
}

/** What happens and when. What people lose comes from the plan, with real numbers. */
function getSteps(way: Way, plan: PlanToCancel, price: string, isDone: boolean): Step[] {
  const period = `every ${plan.period}`;
  if (way === "pause") {
    return [
      { day: "Today", title: isDone ? "You paused your plan" : "You pause your plan", text: "Everything keeps working until your paid time is over.", then: "all" },
      { day: plan.paidUntil, title: "The pause starts", text: `You pay nothing.${plan.inPause ? ` ${plan.inPause}` : ""}`, then: "some" },
      { day: plan.pausedUntil ?? plan.paidUntil, title: "Your plan goes on", text: `You pay ${price} ${period} again. We write to you a week before, so you can still say no.`, then: "all" },
    ];
  }
  return [
    { day: "Today", title: isDone ? "You cancelled your plan" : "You cancel your plan", text: "Everything keeps working. We will not charge you again.", then: "all" },
    { day: plan.paidUntil, title: "Your plan ends", text: plan.afterEnd, then: "some" },
    {
      day: plan.deletedOn,
      title: `We delete your ${plan.deletes}`,
      text: (
        <a href={plan.copyHref} download className="-mt-0.5 inline-block rounded-sm py-0.75 text-foreground underline decoration-foreground/30 underline-offset-4 outline-ring hover:decoration-foreground focus-visible:outline-2">
          Download a copy
        </a>
      ),
      then: "none",
    },
  ];
}

const reasons = ["Too expensive", "I need it only sometimes", "Something is missing", "Too hard to use", "I use something else"].map((label) => ({ value: label, label }));

export interface CancelPlanProps {
  /** Leave it out while you load. */
  plan?: PlanToCancel;
  /** What people chose before, when they come back to this page. */
  stopped?: Way;
  /** Cancels or pauses the plan. Throw an error when it did not work. */
  onStop: (way: Way) => Promise<unknown>;
  /** Takes it back, as if nothing had happened. Throw an error when it did not work. */
  onStartAgain: () => Promise<unknown>;
  /** Saves all chosen reasons, each time people press one. Without it, nobody is asked why. */
  onReason?: (reasons: string[]) => void | Promise<unknown>;
  /** Where people go when they keep the plan. */
  backHref: string;
  currency?: string;
  locale?: string;
  loading?: boolean;
}

export function CancelPlan({
  plan,
  stopped,
  onStop,
  onStartAgain,
  onReason,
  backHref,
  currency = "USD",
  locale = "en-US",
  loading,
}: CancelPlanProps) {
  const [way, setWay] = useState<Way>(stopped ?? "cancel");
  const [done, setDone] = useState(stopped);
  // What they chose before may come later, such as after loading.
  const [before, setBefore] = useState(stopped);
  if (before !== stopped) {
    setBefore(stopped);
    setDone(stopped);
    if (stopped) setWay(stopped);
  }
  const [isBack, setIsBack] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [why, setWhy] = useState<string[]>([]);
  const [whyFailed, setWhyFailed] = useState(false);
  const lastWhy = useRef(0);
  const title = useRef<HTMLHeadingElement>(null);

  if (loading || !plan) return <Loading />;

  const price = moneyWriter(locale, currency)(plan.price);
  // With a yearly plan the days are far away, so they also say the year.
  const day = dayWriter(locale, { month: "long", day: "numeric", year: plan.period === "year" ? "numeric" : undefined });
  const steps = getSteps(way, plan, price, Boolean(done));

  async function save(next: Way | undefined) {
    if (saving) return;
    setSaving(true);
    setFailed(false);
    try {
      await (next ? onStop(next) : onStartAgain());
      setDone(next);
      setIsBack(!next);
      setWhy([]);
      setWhyFailed(false);
      // The title says what happened, so the keyboard goes on from there.
      title.current?.focus();
    } catch {
      setFailed(true);
    }
    setSaving(false);
  }

  return (
    <Card className="@container w-full max-w-xl gap-0 p-0 text-sm">
      <div className="p-4 pb-0 @md:p-6 @md:pb-0">
        <h2 ref={title} tabIndex={-1} className="text-xl leading-snug font-semibold outline-none">
          {done === "cancel" ? "Your plan is cancelled" : done === "pause" ? "Your plan is paused" : isBack ? "Your plan goes on" : "Cancel your plan"}
        </h2>
        <p role="status" className="mt-1 text-pretty text-muted-foreground">
          {done
            ? `Nothing changes before ${day(plan.paidUntil)}. Until ${day(done === "cancel" ? plan.deletedOn : (plan.pausedUntil ?? plan.paidUntil))} you can take it back here.`
            : `${isBack ? "Nothing was lost. " : ""}You are on ${plan.name}, ${price} every ${plan.period}, and paid until ${day(plan.paidUntil)}.`}
        </p>
      </div>

      {!done && plan.pausedUntil && (
        <RadioCards<Way> aria-label="What to do" value={way} onValueChange={setWay} readOnly={saving} className="px-4 pt-4 @md:grid-cols-2 @md:px-6">
          <RadioCard value="cancel" title="Cancel" description="No more payments" />
          <RadioCard value="pause" title="Pause" description={`Pay nothing until ${day(plan.pausedUntil)}`} />
        </RadioCards>
      )}

      <ol className="grid grid-cols-[auto_1fr] gap-x-4 p-4 @md:grid-cols-[minmax(6.5rem,auto)_auto_1fr] @md:p-6">
        {steps.map((step, index) => (
          <li key={index} className="col-span-full grid grid-cols-subgrid">
            <p className="leading-5 text-muted-foreground tabular-nums @max-md:hidden">{step.day === "Today" ? step.day : day(step.day)}</p>
            <Line step={step} isLast={index === steps.length - 1} />
            {/* A new key lets the new words fade in, when people look at the other way. */}
            <div key={way} className="pb-5 transition-opacity duration-300 in-[li:last-child]:pb-0 motion-reduce:transition-none starting:opacity-0">
              <p className="text-xs leading-5 text-muted-foreground @md:hidden">{step.day === "Today" ? step.day : day(step.day)}</p>
              <p className="leading-5 font-semibold">{step.title}</p>
              <p className="mt-0.5 text-pretty text-muted-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-4 p-4 pt-0 @md:p-6 @md:pt-0">
        {failed && (
          <p role="alert" className="text-destructive">
            That did not work. Your plan is as it was before. Try again.
          </p>
        )}
        {done ? (
          <Button variant="secondary" loading={saving} onClick={() => save(undefined)} className="self-start">
            Take it back
          </Button>
        ) : (
          // The dark button does what people came for. Nobody should have to search for it.
          <div className="grid gap-3 @md:grid-cols-2">
            <Button loading={saving} onClick={() => save(way)}>
              {way === "cancel" ? "Cancel plan" : "Pause plan"}
            </Button>
            <a href={backHref} className={buttonVariants({ variant: "secondary" })}>
              Keep plan
            </a>
          </div>
        )}
        {done === "cancel" && onReason && (
          <div className="mt-2 rounded-lg bg-muted p-4">
            <p id="cancel-why" className="font-semibold">
              Why did you cancel?
            </p>
            <p role="status" className="mt-0.5 text-pretty text-muted-foreground">
              {whyFailed ? <span className="text-destructive">We did not get your answer. Press it again.</span> : why.length ? "Thank you. We read every answer." : "Only if you like. It changes nothing about your plan."}
            </p>
            <ChipGroup
              aria-labelledby="cancel-why"
              options={reasons}
              value={why}
              onValueChange={async (next) => {
                const turn = ++lastWhy.current;
                setWhy(next);
                setWhyFailed(false);
                try {
                  await onReason(next);
                } catch {
                  if (turn !== lastWhy.current) return;
                  setWhy(why);
                  setWhyFailed(true);
                }
              }}
              className="mt-3"
            />
          </div>
        )}
      </div>
    </Card>
  );
}

/** The line is full while everything works, has gaps while some of it does, and stops when nothing does. */
function Line({ step, isLast }: { step: Step; isLast: boolean }) {
  return (
    <span aria-hidden="true" className="relative flex w-3 flex-col items-center pt-1">
      <span
        className={cn(
          "size-3 shrink-0 rounded-full border-2 transition-colors duration-300 motion-reduce:transition-none",
          step.then === "all" ? "border-success bg-success" : step.then === "some" ? "border-chart-2" : "border-destructive",
        )}
      >
        {step.then === "none" && <span className="absolute top-2.25 left-0.75 h-0.5 w-1.5 bg-destructive" />}
      </span>
      {(!isLast || step.then === "all") && (
        <span
          className={cn(
            "my-1 min-h-4 w-0.5 flex-1",
            step.then === "all" ? "bg-success" : "bg-[repeating-linear-gradient(to_bottom,var(--chart-2)_0_4px,transparent_4px_9px)]",
            isLast && "mask-b-from-0%",
          )}
        />
      )}
    </span>
  );
}

function Loading() {
  return (
    <Card className="w-full max-w-xl gap-0 p-0 text-sm">
      <p role="status" className="sr-only">
        Loading your plan
      </p>
      <div aria-hidden="true" className="flex flex-col gap-3 p-5">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="w-64 max-w-full" />
        {[56, 72, 48].map((width) => (
          <div key={width} className="mt-5 flex gap-4">
            <Skeleton className="w-20 shrink-0" />
            <Skeleton style={{ width: `${width}%` }} />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="p-5">
        <Skeleton className="h-9 w-32" />
      </div>
    </Card>
  );
}

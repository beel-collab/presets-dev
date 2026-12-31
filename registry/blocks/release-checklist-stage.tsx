"use client";

import { useRef, useState } from "react";
import { Button, type ButtonProps } from "@/components/presets/button";
import { attempt, type Release, type ReleaseCheck, type ReleaseHandlers, type Rollout } from "@/components/presets/release-checklist";
import { ReleaseCrowd } from "@/components/presets/release-checklist-crowd";
import { cn } from "@/lib/utils";

export interface ReleaseStageProps extends Pick<ReleaseHandlers, "onStart" | "onGoOn" | "onStop" | "onTakeBack"> {
  release: Release;
  rollout: Rollout;
  /** All checks it waits for, and the ones of them that still hold it back. */
  needed: ReleaseCheck[];
  holding: ReleaseCheck[];
  warnings: number;
  passedOver: number;
  locale: string;
}

/** The release itself: what holds it back, and then who has it. */
export function ReleaseStage({ release, rollout, needed, holding, warnings, passedOver, onStart, onGoOn, onStop, onTakeBack, locale }: ReleaseStageProps) {
  const { version, previous, title, summary, people, steps } = release;
  const { state, percent, problem, health = [] } = rollout;
  const heading = useRef<HTMLParagraphElement>(null);
  const [busy, setBusy] = useState("");
  const [failed, setFailed] = useState(false);
  const next = steps.find((step) => step > percent);
  const start = steps[0] ?? 100;
  const number = new Intl.NumberFormat(locale);
  const share = (value: number) => new Intl.NumberFormat(locale, { style: "percent" }).format(value / 100);
  const having = number.format(Math.round((people * percent) / 100));
  const isHeld = holding.length > 0;
  const isOpen = state === "waiting" || state === "back";
  const asked = [warnings > 0 && `${warnings} ${warnings === 1 ? "warning" : "warnings"}`, passedOver > 0 && `${passedOver} skipped`].filter(Boolean).join(", ");

  function run(name: string, action: () => Promise<unknown>) {
    if (busy) return;
    setBusy(name);
    setFailed(false);
    attempt(action, (worked) => {
      setBusy("");
      setFailed(!worked);
      // The next button at this place does something else, so nobody should press it twice by accident.
      if (worked) requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    });
  }

  const words: Record<Rollout["state"], [string, string]> = {
    waiting: isHeld ? [`${holding.length} ${holding.length === 1 ? "thing holds" : "things hold"} it back`, `Then it goes to ${share(start)} of ${number.format(people)} people first.`] : ["Nothing holds it back", `${asked ? `${asked}. ` : ""}It goes to ${share(start)} of ${number.format(people)} people first.`],
    rolling: [percent >= 100 ? `Everyone gets ${version}` : `${share(percent)} have ${version}`, `${having} of ${number.format(people)} people. ${next ? `We watch it, and then go on to ${next >= 100 ? "everyone" : share(next)}.` : ""}`],
    stopped: [problem ? "It stopped by itself" : `Stopped at ${share(percent)}`, `${problem ? `${problem} ` : ""}${having} people keep ${version} until you decide.`],
    done: [`Everyone has ${version}`, `${number.format(people)} people. You can still take it back.`],
    back: [`Everyone is back on ${previous}`, isHeld ? "Look at what holds it back before you try again." : "Nothing is lost. Start again when it is fixed."],
  };
  const [headline, sentence] = words[state];

  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-7 rounded-lg p-4 transition-colors duration-500 motion-reduce:transition-none @lg:p-5", !isOpen && "@3xl:grid-cols-[minmax(0,1fr)_25rem]", state === "stopped" && problem ? "bg-[color-mix(in_oklab,var(--red-soft)_55%,var(--card))]" : state === "done" ? "bg-[color-mix(in_oklab,var(--green-soft)_50%,var(--card))]" : "bg-muted")}>
      <div className={cn("min-w-0", isOpen ? "grid gap-x-6 @lg:grid-cols-[minmax(0,1fr)_auto] @lg:*:col-span-full" : "flex flex-col")}>
        <div>
          <h2 className="font-semibold text-pretty wrap-anywhere">{title}</h2>
          {summary && <p className="text-pretty wrap-anywhere text-muted-foreground">{summary}</p>}
        </div>
        <div role="status" className={cn("mt-6", isOpen ? "@lg:col-span-1!" : "@3xl:mt-auto @3xl:pt-5")}>
          <p ref={heading} tabIndex={-1} className="text-2xl/8 font-semibold tracking-tight text-balance outline-none @lg:text-[1.75rem]/9">
            {headline}
          </p>
          <p className="mt-1.5 max-w-md text-pretty wrap-anywhere text-muted-foreground">{sentence}</p>
        </div>
        {isOpen && needed.length > 0 && <Ready needed={needed} count={needed.length - holding.length} number={number} />}
        {failed && (
          <p role="alert" className="mt-4 text-destructive">
            That did not work, and nothing changed. Try again.
          </p>
        )}
        <div className={cn("mt-5 flex flex-wrap gap-2", isOpen && "@lg:col-span-1! @lg:col-start-2! @lg:row-start-2 @lg:mt-6 @lg:self-end")}>
          {isOpen && (
            <Button size="lg" disabled={isHeld} focusableWhenDisabled loading={busy === "start"} onClick={() => run("start", onStart)} className="pointer-coarse:h-11">
              {state === "back" ? "Start again" : "Start"} with {share(start)}
            </Button>
          )}
          {state === "rolling" && (
            <StageButton loading={busy === "stop"} onClick={() => run("stop", onStop)}>
              Stop here
            </StageButton>
          )}
          {state === "stopped" && onGoOn && !problem && (
            <StageButton loading={busy === "on"} onClick={() => run("on", onGoOn)}>
              Go on
            </StageButton>
          )}
          {!isOpen && (
            <StageButton variant={problem ? "default" : "destructive"} loading={busy === "back"} onClick={() => run("back", onTakeBack)}>
              Take {version} back
            </StageButton>
          )}
          {onGoOn && ((state === "rolling" && next) || (state === "stopped" && problem)) && (
            <StageButton variant="secondary" loading={busy === "on"} onClick={() => run("on", onGoOn)}>
              {state === "stopped" ? "Go on anyway" : next === 100 ? "Give it to everyone now" : `Go to ${share(next!)} now`}
            </StageButton>
          )}
        </div>
      </div>

      {!isOpen && (
        <div className="min-w-0 self-center transition-opacity duration-500 motion-reduce:transition-none starting:opacity-0">
          <ReleaseCrowd percent={percent} bad={Boolean(problem) && state === "stopped"} />
          <Steps steps={steps} rollout={rollout} share={share} />
          {health.length > 0 && (
            <dl className="mt-4 grid grid-cols-2 gap-2">
              {health.map(({ label, before, now, bad }) => (
                <div key={label} className={cn("min-w-0 rounded-md px-3 py-2 transition-[background-color,opacity] duration-300 motion-reduce:transition-none starting:opacity-0", bad ? "bg-red-soft text-red-ink" : "bg-card")}>
                  <dt className={cn("text-xs wrap-anywhere", !bad && "text-muted-foreground")}>{label}</dt>
                  <dd className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
                    <span className="text-base font-semibold">{now}</span>
                    <span className={cn("text-xs", !bad && "text-muted-foreground")}>{before} before</span>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </div>
  );
}

const open = "bg-[color-mix(in_oklab,var(--muted-foreground)_28%,transparent)]";
const tones = { passed: "bg-success", over: "bg-success", failed: "bg-destructive", running: open, waiting: open };
const order = Object.keys(tones);

/** One piece for each check it waits for: green is ready, red failed, gray is open. The fine ones come first, so it fills up from the start. */
function Ready({ needed, count, number }: { needed: ReleaseCheck[]; count: number; number: Intl.NumberFormat }) {
  const pieces = needed.map(({ state, passedOver }) => (passedOver ? "over" : state)).sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return (
    <div className="mt-6 flex items-center gap-4">
      <span aria-hidden="true" className={cn("flex h-2 min-w-0 flex-1", pieces.length > 20 ? "gap-px" : "gap-1")}>
        {pieces.map((piece, index) => (
          <span key={index} className={cn("flex-1 rounded-full transition-colors duration-500 motion-reduce:transition-none", tones[piece])} />
        ))}
      </span>
      <span className="shrink-0 font-medium tabular-nums">
        {number.format(count)} of {number.format(needed.length)} ready
      </span>
    </div>
  );
}

function StageButton({ className, ...props }: ButtonProps) {
  return <Button className={cn("pointer-coarse:h-11", className)} {...props} />;
}

/** Where it is, and how long until the next step. */
function Steps({ steps, rollout, share }: { steps: number[]; rollout: Rollout; share: (value: number) => string }) {
  const { state, percent, problem, since, nextAt } = rollout;
  const time = since !== undefined && nextAt !== undefined ? nextAt - since : 0;
  return (
    <ol aria-label="Steps" className="mt-4 flex gap-1.5">
      {steps.map((step, index) => {
        const before = steps[index - 1] ?? 0;
        const reached = percent >= step;
        const isNext = state === "rolling" && percent === before && time > 0;
        return (
          <li key={step} aria-current={percent === step ? "step" : undefined} className={cn("flex-1", step >= 100 ? "min-w-max" : "min-w-0")}>
            <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--muted-foreground)_24%,transparent)]">
              {isNext && (
                <span
                  key={nextAt}
                  // It fills until the next step starts.
                  ref={(bar) => {
                    const run = bar!.animate({ scale: ["0 1", "1 1"] }, { duration: time, fill: "both" });
                    run.currentTime = Math.max(Date.now() - since!, 0);
                    return () => run.cancel();
                  }}
                  className="block h-full origin-left rounded-full bg-primary opacity-50"
                />
              )}
              <span className={cn("block h-full origin-left rounded-full transition-[scale,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", state === "stopped" && problem ? "bg-destructive" : "bg-primary", isNext && "hidden", !reached && "scale-x-0")} />
            </span>
            <span className={cn("mt-1.5 block text-xs whitespace-nowrap tabular-nums", reached ? "font-medium text-foreground" : "text-muted-foreground")}>
              {step >= 100 ? "Everyone" : share(step)}
              {reached && <span className="sr-only">, reached</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

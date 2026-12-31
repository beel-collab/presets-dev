"use client";

import { Accordion } from "@base-ui/react/accordion";
import { type ComponentProps, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Progress } from "@/components/presets/progress";
import { useFold } from "@/components/presets/use-fold";
import { cn } from "@/lib/utils";

export interface ChecklistItem {
  id: string;
  title: string;
  /** Why it helps, in one or two sentences. */
  description?: ReactNode;
  /** The button that does the step or goes to it. It goes away when the step is done. */
  action?: ReactNode;
  done: boolean;
}

export interface ChecklistProps extends Omit<ComponentProps<"section">, "title" | "children" | "ref"> {
  title: string;
  items: ChecklistItem[];
  /** The heading level that fits the page around it. */
  as?: "h2" | "h3";
  /** Takes the place of the title when every step is done. */
  doneTitle?: string;
  /** What people can do next, when every step is done. */
  doneText?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  /** Called when people close the finished list. Save it here. */
  onOpenChange?: (open: boolean) => void;
}

function focusStep(list: HTMLElement | null, id: string) {
  list?.querySelector<HTMLElement>(`[data-step="${CSS.escape(id)}"] button`)?.focus({ preventScroll: true });
}

/** Time to see the check before the list moves on. */
const beat = 650;

export function Checklist({
  title,
  items,
  as: Title = "h3",
  doneTitle = "You are all set",
  doneText,
  open,
  defaultOpen = true,
  onOpenChange,
  className,
  ...props
}: ChecklistProps) {
  const doneIds = items.filter(({ done }) => done).map(({ id }) => id);
  const finished = doneIds.length === items.length;

  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const [step, setStep] = useState(items.find(({ done }) => !done)?.id);
  const [settled, setSettled] = useState(finished);
  const [before, setBefore] = useState(doneIds);
  const [justDone, setJustDone] = useState<string>();
  const list = useRef<HTMLDivElement>(null);
  const focused = useRef<string>(null);

  if (before.join() !== doneIds.join()) {
    setBefore(doneIds);
    setJustDone(doneIds.find((id) => !before.includes(id)));
    if (!finished) setSettled(false);
  }

  const place = items.findIndex(({ id }) => id === justDone);
  // The button of a step stops working once the step is done, so focus goes to the name of the step.
  useLayoutEffect(() => {
    if (justDone && focused.current === justDone) focusStep(list.current, justDone);
  }, [justDone]);

  const nextId = (items.find(({ done }, index) => !done && index > place) ?? items.find(({ done }) => !done))?.id;
  useEffect(() => {
    if (!justDone) return;
    const timer = setTimeout(() => {
      if (!nextId) return setSettled(true);
      // Only moves on from the step people were in. A step that is done elsewhere just gets its check.
      if (step !== justDone && step !== undefined) return setJustDone(undefined);
      if (focused.current === justDone) focusStep(list.current, nextId);
      setStep(nextId);
      setJustDone(undefined);
    }, beat);
    return () => clearTimeout(timer);
  }, [justDone, nextId, step]);

  const { ref, present } = useFold<HTMLElement>(open ?? ownOpen);
  const { ref: stepsRef, present: showSteps } = useFold(!(finished && settled));
  const { ref: endingRef, present: showEnding } = useFold(finished && settled);
  if (!present) return null;

  const ItemTitle = Title === "h2" ? "h3" : "h4";
  return (
    <section ref={ref} data-slot="checklist" aria-label={title} className={cn("w-full rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm text-card-foreground", className)} {...props}>
      <div className="flex items-center justify-between gap-4 px-4 py-4">
        <Title className="min-w-0 text-base leading-snug font-semibold text-pretty">{finished ? doneTitle : title}</Title>
        <Progress
          shape="ring"
          size={20}
          aria-label={title}
          value={doneIds.length}
          max={items.length}
          valueText={`${doneIds.length} of ${items.length}`}
          done={`${items.length} of ${items.length}`}
          className="shrink-0 [&_[role=progressbar]]:flex-row-reverse [&_[role=progressbar]]:gap-2.5"
        />
      </div>

      {showSteps && (
        <div ref={stepsRef}>
          <div ref={list} className="border-t p-2">
            <Accordion.Root value={step ? [step] : []} onValueChange={(value: string[]) => setStep(value.at(-1))}>
              {items.map(({ id, title: name, description, action, done }) => (
                <Accordion.Item key={id} value={id} data-step={id} onFocus={() => (focused.current = id)} onBlur={() => (focused.current = null)} className="group/step rounded-lg transition-colors data-open:bg-muted">
                  <Accordion.Header render={<ItemTitle />}>
                    <Accordion.Trigger className="flex w-full cursor-pointer items-start gap-3 rounded-md px-3 py-2.5 text-left leading-6 outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2">
                      <Mark done={done} />
                      <span className={cn("min-w-0 flex-1 font-medium transition-colors duration-300 wrap-anywhere", done && "font-normal text-muted-foreground")}>
                        {name}
                        <span className="sr-only">{done ? ", done" : ", not done"}</span>
                      </span>
                      <svg
                        viewBox="0 0 24 24"
                        className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-open/step:rotate-180 motion-reduce:transition-none"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m7 10 5 5 5-5" />
                      </svg>
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height,opacity] duration-280 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
                    <div className="pr-10 pb-4 pl-11">
                      {description && <div className="max-w-prose text-pretty text-muted-foreground">{description}</div>}
                      {/* It stays until the step folds, so nothing jumps while the check is drawn. */}
                      {action && (!done || id === justDone) && (
                        <div inert={done} className="mt-3 flex flex-wrap items-center gap-2 transition-opacity duration-200 inert:opacity-40">
                          {action}
                        </div>
                      )}
                    </div>
                  </Accordion.Panel>
                </Accordion.Item>
              ))}
            </Accordion.Root>
          </div>
        </div>
      )}

      {showEnding && (
        <div ref={endingRef} className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-4 pb-4">
          <div className="min-w-0 flex-1 basis-56 text-pretty text-muted-foreground">{doneText}</div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setOwnOpen(false);
              onOpenChange?.(false);
            }}
          >
            Close
          </Button>
        </div>
      )}
      <span role="status" className="sr-only">
        {justDone && !finished && `${items[place]?.title}, done.`}
      </span>
    </section>
  );
}

/** A thin circle that fills from the middle, and then gets its check. */
function Mark({ done }: { done: boolean }) {
  return (
    <span aria-hidden="true" className={cn("relative mt-0.5 size-5 shrink-0 rounded-full border-[1.5px] border-muted-foreground/60 transition-colors", done && "border-success")}>
      <span
        className={cn(
          "absolute -inset-[1.5px] scale-0 rounded-full bg-success transition-[scale] duration-350 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none",
          done && "scale-100",
        )}
      />
      <svg viewBox="0 0 24 24" className="absolute inset-0 m-auto size-3 stroke-card" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="m4 12.5 5 5L20 6.5"
          pathLength={1}
          strokeDasharray="1 2"
          className={cn(
            "opacity-0 transition-[stroke-dashoffset,opacity] duration-250 ease-out [stroke-dashoffset:1] motion-reduce:transition-none",
            done && "opacity-100 delay-150 [stroke-dashoffset:0]",
          )}
        />
      </svg>
    </span>
  );
}

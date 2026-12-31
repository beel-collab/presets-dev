"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import type { AgentStep } from "@/components/presets/agent-steps";
import { cn } from "@/lib/utils";

interface Drag {
  id: string;
  from: number;
  to: number;
  /** The height of the step that moves. The others make room of this size. */
  size: number;
  dropped: boolean;
}

/** The part of AgentSteps where people change the plan before it starts. */
export function AgentStepsDraft({ steps, onStepsChange }: { steps: AgentStep[]; onStepsChange: (steps: AgentStep[]) => void }) {
  const list = useRef<HTMLOListElement>(null);
  const focusNext = useRef<{ id: string; part: "textarea" | "button" }>(undefined);
  const grab = useRef({ y: 0, middles: [] as number[] });
  const [drag, setDrag] = useState<Drag>();
  const [message, setMessage] = useState("");

  const row = (id: string) => list.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`);

  // A step that was just added gets the cursor, and a moved one keeps the focus.
  useEffect(() => {
    if (!focusNext.current) return;
    const { id, part } = focusNext.current;
    const target = row(id)?.querySelector<HTMLElement>(part);
    focusNext.current = undefined;
    if (document.activeElement === target) return;
    target?.focus();
    if (target instanceof HTMLTextAreaElement) target.setSelectionRange(target.value.length, target.value.length);
  });

  function add(after: number) {
    const id = `new-${Math.random().toString(36).slice(2)}`;
    focusNext.current = { id, part: "textarea" };
    onStepsChange([...steps.slice(0, after + 1), { id, title: "" }, ...steps.slice(after + 1)]);
  }
  function remove(index: number) {
    const near = steps[index - 1] ?? steps[index + 1];
    if (near) focusNext.current = { id: near.id, part: "textarea" };
    onStepsChange(steps.filter((_, other) => other !== index));
    setMessage("Step removed");
  }
  function move(from: number, to: number) {
    if (to < 0 || to >= steps.length || to === from) return;
    const moved = steps.filter((_, index) => index !== from);
    moved.splice(to, 0, steps[from]);
    onStepsChange(moved);
    setMessage(`Moved to place ${to + 1} of ${steps.length}`);
  }

  function pick(event: PointerEvent, index: number) {
    if (event.button !== 0 || drag || !list.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const boxes = [...list.current.children].map((item) => item.getBoundingClientRect());
    grab.current = { y: event.pageY, middles: boxes.map(({ top, height }) => top + height / 2 - boxes[index].top - boxes[index].height / 2) };
    setDrag({ id: steps[index].id, from: index, to: index, size: boxes[index].height, dropped: false });
  }
  function pull(event: PointerEvent) {
    if (!drag || drag.dropped) return;
    const { y, middles } = grab.current;
    // It cannot leave the list.
    const by = Math.min(Math.max(event.pageY - y, middles[0] - 8), middles[middles.length - 1] + 8);
    row(drag.id)?.style.setProperty("--by", `${by}px`);
    const to = middles.filter((middle, index) => index !== drag.from && (index < drag.from ? middle <= by : middle < by)).length;
    if (to !== drag.to) setDrag({ ...drag, to });
  }
  function drop() {
    if (!drag || drag.dropped || !list.current) return;
    const items = [...list.current.children] as HTMLElement[];
    const passed = drag.to > drag.from ? items.slice(drag.from + 1, drag.to + 1) : items.slice(drag.to, drag.from);
    const by = passed.reduce((sum, item) => sum + item.offsetHeight, 0) * Math.sign(drag.to - drag.from);
    const item = row(drag.id);
    const now = Number.parseFloat(item?.style.getPropertyValue("--by") || "0");
    item?.style.setProperty("--by", `${by}px`);
    setDrag({ ...drag, dropped: true });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(by - now) < 1;
    const settled = still ? undefined : item?.animate([{ translate: `0 ${now}px` }, { translate: `0 ${by}px` }], { duration: 200, easing: "cubic-bezier(0.16,1,0.3,1)" });
    const finish = () => {
      item?.style.removeProperty("--by");
      setDrag(undefined);
      move(drag.from, drag.to);
    };
    if (settled) settled.onfinish = finish;
    else finish();
  }

  function onGripKey(event: KeyboardEvent, index: number) {
    const by = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!by) return;
    event.preventDefault();
    focusNext.current = { id: steps[index].id, part: "button" };
    move(index, index + by);
  }
  function onTextKey(event: KeyboardEvent<HTMLTextAreaElement>, index: number) {
    if (event.nativeEvent.isComposing) return;
    const by = event.altKey ? { ArrowUp: -1, ArrowDown: 1 }[event.key] : undefined;
    if (by) {
      event.preventDefault();
      focusNext.current = { id: steps[index].id, part: "textarea" };
      move(index, index + by);
    } else if (event.key === "Enter") {
      event.preventDefault();
      add(index);
    } else if (event.key === "Backspace" && !steps[index].title && steps.length > 1) {
      event.preventDefault();
      remove(index);
    }
  }

  return (
    <>
      <ol ref={list} className={cn(drag && "select-none")}>
        {steps.map((step, index) => {
          const held = drag?.id === step.id;
          const shift = !drag || held ? 0 : index > drag.from && index <= drag.to ? -drag.size : index < drag.from && index >= drag.to ? drag.size : 0;
          return (
            <li
              key={step.id}
              data-id={step.id}
              style={{ translate: held ? "0 var(--by, 0px)" : `0 ${shift}px` }}
              className={cn(
                "group relative flex items-start gap-2.5 rounded-md px-2 py-2 leading-5 outline-ring hover:bg-accent has-[textarea:focus]:bg-accent has-[textarea:focus]:outline-2 has-[textarea:focus]:-outline-offset-1",
                drag && !held && "transition-[translate] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                held && "z-10 bg-accent shadow-lg",
              )}
            >
              <button
                type="button"
                aria-label={`Move step ${index + 1}. Use the arrow keys.`}
                onPointerDown={(event) => pick(event, index)}
                onPointerMove={pull}
                onPointerUp={drop}
                onPointerCancel={drop}
                onKeyDown={(event) => onGripKey(event, index)}
                className={cn(
                  "-mx-1 -my-0.5 grid size-6 shrink-0 cursor-grab touch-none place-items-center rounded-sm text-muted-foreground outline-ring hover:text-foreground focus-visible:outline-2",
                  held && "cursor-grabbing text-foreground",
                )}
              >
                <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  {[6, 12, 18].flatMap((y) => [9, 15].map((x) => <circle key={`${x} ${y}`} cx={x} cy={y} r="1.6" />))}
                </svg>
              </button>
              <div className="min-w-0 flex-1">
                {/* The hidden copy of the text gives the field its height, in every browser. */}
                <div className="grid text-base/5 wrap-anywhere whitespace-pre-wrap *:[grid-area:1/1] sm:text-sm/5">
                  <span aria-hidden="true" className="invisible">
                    {step.title || " "}
                  </span>
                  <textarea
                    rows={1}
                    value={step.title}
                    aria-label={`Step ${index + 1}`}
                    placeholder="What should happen?"
                    onChange={(event) => {
                      const title = event.target.value.replace(/\n/g, " ");
                      onStepsChange(steps.map((other) => (other.id === step.id ? { ...other, title } : other)));
                    }}
                    onKeyDown={(event) => onTextKey(event, index)}
                    className="w-full resize-none overflow-hidden bg-transparent text-balance outline-none placeholder:text-muted-foreground"
                  />
                </div>
                {step.steps?.map((inner) => (
                  <p key={inner.id} className="text-xs/5 text-muted-foreground">
                    {inner.title}
                  </p>
                ))}
              </div>
              <button
                type="button"
                aria-label={`Remove step ${index + 1}`}
                onClick={() => remove(index)}
                className="-mx-1 -my-0.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground opacity-0 outline-ring group-focus-within:opacity-100 group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 [@media(hover:none)]:opacity-100"
              >
                <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        onClick={() => add(steps.length - 1)}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-2 text-start leading-5 text-muted-foreground outline-ring hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Add a step
      </button>
      <span role="status" className="sr-only">
        {message}
      </span>
    </>
  );
}

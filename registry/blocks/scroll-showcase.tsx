"use client";

import { type ComponentType, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface ShowcaseStep {
  title: string;
  text: ReactNode;
}

export interface ScrollShowcaseProps {
  title: string;
  text?: ReactNode;
  /** Three to five. */
  steps: ShowcaseStep[];
  /** Your picture: a component that gets the number of the step and shows its state. The first step is 0. Its file starts with "use client". */
  picture: ComponentType<{ step: number }>;
}

/** The step that crosses a line a little below the middle of the screen. On a phone that is right under the picture. */
function useStepInView() {
  const list = useRef<HTMLOListElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    const observer = new IntersectionObserver(
      ([{ rootBounds }]) => {
        // Counts from the top, so a jump past several steps, or back to the start, is right too.
        const line = rootBounds?.top ?? innerHeight * 0.58;
        setStep(Math.max(items.filter((item) => item.getBoundingClientRect().top <= line).length - 1, 0));
      },
      { rootMargin: "-58% 0px -42% 0px" },
    );
    for (const item of items) observer.observe(item);
    return () => observer.disconnect();
  }, []);
  return { list, step };
}

export function ScrollShowcase({ title, text, steps, picture: Picture }: ScrollShowcaseProps) {
  const titleId = useId();
  const { list, step } = useStepInView();

  return (
    <section aria-labelledby={titleId} className="@container w-full px-4 py-16 @3xl:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 id={titleId} className="max-w-xl text-3xl font-semibold tracking-tight text-balance @3xl:text-[2.625rem] @3xl:leading-[1.15]">
          {title}
        </h2>
        {text && <p className="mt-3 max-w-lg text-lg text-pretty text-muted-foreground">{text}</p>}

        <div className="mt-10 @3xl:mt-6 @3xl:grid @3xl:grid-cols-[2fr_3fr] @3xl:gap-16">
          {/* It stands still while the text moves. On screens that are not high enough for both, it scrolls away. */}
          <div className="top-(--header-height,0px) z-10 -mx-4 self-start bg-background px-4 py-4 @3xl:order-2 @3xl:mx-0 @3xl:px-0 @3xl:py-10 [@media(min-height:36rem)]:sticky">
            <Picture step={step} />
          </div>
          <ol ref={list}>
            {steps.map(({ title, text }, index) => (
              <li key={title} className="min-h-60 py-8 @3xl:min-h-80 @3xl:py-10 @3xl:last:min-h-[30rem]">
                <h3 className={cn("text-2xl font-semibold tracking-tight text-balance transition-colors duration-300 motion-reduce:transition-none", index !== step && "text-muted-foreground")}>{title}</h3>
                <p className="mt-3 max-w-md text-base leading-7 text-pretty text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

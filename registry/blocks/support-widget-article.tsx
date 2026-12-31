"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Markdown } from "@/components/presets/markdown";
import { Heading, Icon, paths, Row } from "@/components/presets/support-widget-parts";
import type { SupportArticle } from "@/components/presets/support-widget-state";

export interface SupportArticleViewProps {
  article: SupportArticle;
  /** Other articles that may fit, for when this one did not help. */
  others: SupportArticle[];
  onArticle: (id: string) => void;
  onAsk: () => void;
  onFeedback: (helped: boolean) => void;
}

/** One article, to read without leaving the page. When it did not help, it leads on. */
export function SupportArticleView({ article, others, onArticle, onAsk, onFeedback }: SupportArticleViewProps) {
  const [helped, setHelped] = useState<boolean>();
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (helped === undefined) return;
    const box = scroller.current;
    box?.scrollTo({ top: box.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [helped]);

  function answer(value: boolean) {
    setHelped(value);
    onFeedback(value);
  }

  return (
    <div ref={scroller} data-scroller className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-1 pb-[max(1.5rem,var(--safe-bottom,0px))] [scrollbar-width:thin]">
      <article>
        <h3 data-start tabIndex={-1} className="text-xl font-semibold tracking-tight text-balance outline-none">
          {article.title}
        </h3>
        <p className="mt-3 text-sm leading-7 text-pretty">{article.answer}</p>
        {article.sections.map((section, index) => (
          <section key={section.title} className="mt-6">
            <h4 data-section={index} tabIndex={-1} className="text-sm font-semibold outline-none">
              {section.title}
            </h4>
            <Markdown text={section.text} className="mt-1.5 gap-3 text-sm leading-6 text-muted-foreground [&_strong]:font-medium [&_strong]:text-foreground" />
          </section>
        ))}
      </article>

      <section aria-label="Did this help?" className="mt-8 border-t pt-4">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-semibold">Did this help?</p>
          <div className="flex gap-2">
            {[true, false].map((value) => (
              <Button
                key={`${value}`}
                variant="secondary"
                size="sm"
                aria-pressed={helped === value}
                onClick={() => answer(value)}
                className="min-w-14 aria-pressed:bg-chosen aria-pressed:text-chosen-ink pointer-coarse:h-10 pointer-coarse:min-w-16"
              >
                {value ? "Yes" : "No"}
              </Button>
            ))}
          </div>
        </div>
        <p role="status" className="mt-1 text-sm text-pretty text-muted-foreground empty:hidden">
          {helped === true && "Good to hear. Thank you."}
          {helped === false && "Sorry about that. A person can help you, and sees that you read this."}
        </p>
        {helped === false && (
          <div className="mt-4 transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-2 starting:opacity-0">
            <Button onClick={onAsk} className="w-full">
              Write to us
            </Button>
            {others.length > 0 && (
              <div className="-mx-3 mt-5">
                <Heading>Or one of these</Heading>
                {others.map(({ id, title }) => (
                  <Row key={id} onClick={() => onArticle(id)}>
                    <span className="min-w-0 flex-1 text-pretty">{title}</span>
                    <Icon path={paths.next} className="text-muted-foreground" />
                  </Row>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

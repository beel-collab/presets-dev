"use client";

import { type MouseEventHandler, useRef } from "react";
import type { HelpArticle, HelpTopic } from "@/components/presets/help-center-find";
import { useReadingPlace } from "@/components/presets/hash-pages";
import { Markdown } from "@/components/presets/markdown";
import { ResponseFeedback, type ResponseFeedbackProps } from "@/components/presets/response-feedback";
import { cn } from "@/lib/utils";

const link = "rounded-sm underline decoration-foreground/30 underline-offset-4 outline-ring transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2";

/** The picture of a topic on its color. */
export function TopicIcon({ tint, icon }: { tint?: string; icon?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid size-9 shrink-0 place-items-center rounded-md", tint)}>
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={icon} />
      </svg>
    </span>
  );
}

export interface HelpArticleViewProps {
  article: HelpArticle;
  /** All articles, for the links to others about the same topic. */
  articles: HelpArticle[];
  topics: HelpTopic[];
  /** Your address for questions, for people without JavaScript. */
  email: string;
  onAsk: MouseEventHandler;
  /** Saves if the article helped. Without it, nobody is asked. */
  onFeedback?: ResponseFeedbackProps["onSend"];
}

/** One article. It is always in the page, and shows when the address points at it or into it. */
export function HelpArticleView({ article, articles, topics, email, onAsk, onFeedback }: HelpArticleViewProps) {
  const { id, topic, title, answer, updated, sections } = article;
  const root = useRef<HTMLElement>(null);
  const place = useReadingPlace(root);
  const others = articles.filter((one) => one.topic === topic && one.id !== id);

  return (
    <article ref={root} id={id} data-hash-page className="scroll-mt-44">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <a href="#help" className={link}>
          Help
        </a>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        {topic}
      </nav>
      <div className="mt-4 grid gap-x-16 @3xl:grid-cols-[minmax(0,1fr)_13rem]">
        <header>
          <TopicIcon {...topics.find(({ name }) => name === topic)} />
          <h1 tabIndex={-1} className="mt-4 text-3xl font-semibold tracking-tight text-balance outline-none sm:text-4xl">
            {title}
          </h1>
          <p className="mt-6 rounded-xl bg-orange-soft/60 p-5 text-lg leading-8 text-pretty">{answer}</p>
        </header>

        <nav aria-label="On this page" className="mt-6 rounded-xl bg-muted p-4 text-sm @3xl:sticky @3xl:top-20 @3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1 @3xl:mt-2 @3xl:self-start @3xl:bg-transparent @3xl:p-0">
          <p className="px-3 font-medium">On this page</p>
          <ul className="mt-1.5 space-y-0.5">
            {sections.map((section, index) => {
              const hash = `${id}-${index + 1}`;
              return (
                <li key={hash}>
                  <a
                    href={`#${hash}`}
                    aria-current={place === hash ? "location" : undefined}
                    className="block rounded-md px-3 py-1.5 text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 pointer-coarse:py-2.5 @3xl:aria-[current]:bg-accent @3xl:aria-[current]:font-medium @3xl:aria-[current]:text-foreground"
                  >
                    {section.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0">
          {sections.map((section, index) => (
            <section key={section.title} className="mt-10">
              <h2 id={`${id}-${index + 1}`} tabIndex={-1} className="scroll-mt-20 text-xl font-semibold tracking-tight outline-none">
                {section.title}
              </h2>
              <Markdown text={section.text} className="mt-3 text-base" />
            </section>
          ))}

          <div className="mt-14 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-5">
            {onFeedback && (
              <div className="mb-2 flex flex-wrap items-baseline gap-x-4 gap-y-2 noscript:hidden">
                <h2 className="font-semibold">Did this help?</h2>
                <ResponseFeedback
                  aria-label="Did this help?"
                  reasons={["Not my question", "Hard to follow", "Something is missing", "It did not work"]}
                  onSend={onFeedback}
                  className="w-auto flex-1"
                />
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              Still stuck?{" "}
              <a href={`mailto:${email}`} onClick={onAsk} className={`${link} text-foreground`}>
                Ask a person
              </a>
              . Last changed on {updated}.
            </p>
          </div>

          {others.length > 0 && (
            <nav aria-label={`More about ${topic}`} className="mt-10">
              <h2 className="text-lg font-semibold tracking-tight">More about {topic.toLowerCase()}</h2>
              <ul className="mt-2 -ml-3">
                {others.map((one) => (
                  <li key={one.id}>
                    <a href={`#${one.id}`} className="flex min-h-10 items-center rounded-md px-3 py-2 text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2">
                      {one.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </article>
  );
}

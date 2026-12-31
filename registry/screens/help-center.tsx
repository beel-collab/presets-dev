"use client";

import { type MouseEvent, type ReactNode, useRef, useState } from "react";
import { CompanyMark } from "@/components/presets/company-mark";
import { hashPagesCss, useHashFocus, useHashPage } from "@/components/presets/hash-pages";
import { HelpArticleView, TopicIcon } from "@/components/presets/help-center-article";
import { HelpContact, type HelpContactProps } from "@/components/presets/help-center-contact";
import type { HelpArticle, HelpTopic } from "@/components/presets/help-center-find";
import { HelpSearch } from "@/components/presets/help-center-search";
import type { Feedback } from "@/components/presets/response-feedback";
import { cn } from "@/lib/utils";

const quietLink = "rounded-sm outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4";

export interface HelpCenterProps extends Pick<HelpContactProps, "contact" | "people" | "onSend"> {
  /** Your name. Without a logo, it shows in words. */
  company: string;
  /** Your logo, as an svg or an img. */
  logo?: ReactNode;
  /** One or two links at the top, such as to the account. On a narrow phone, only the last one shows. */
  links?: { label: string; href: string }[];
  articles: HelpArticle[];
  /** The address of a wide photo behind the title. Without it, the title stands on a soft color. */
  picture?: string;
  /** The groups on the first page, in their order. */
  topics: HelpTopic[];
  /** What people look for most. Each one is a button under the search. */
  searches?: string[];
  /** Something that many people ask about today, with the id of the article that helps. Leave it out when all is well. */
  notice?: { text: string; article: string };
  /** Saves if an article helped. Gets null when people take it back. Throw an error when it did not work. Without it, nobody is asked. */
  onFeedback?: (article: string, feedback: Feedback | null) => Promise<unknown>;
}

/** The public help of a product: a search that answers, every article, and a way to a person. All text is in the page without JavaScript. */
export function HelpCenter({ company, logo, links = [], articles, picture, topics, searches = [], notice, contact, people, onSend, onFeedback }: HelpCenterProps) {
  const root = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [question, setQuestion] = useState("");
  const [sentTo, setSentTo] = useState<string>();
  const page = useHashPage();
  useHashFocus(root);

  function open(hash: string) {
    setSearch("");
    // The same address again does not count as a change, so the title gets the focus here.
    if (location.hash === `#${hash}`) document.getElementById(hash)?.querySelector<HTMLElement>("h1")?.focus();
    location.hash = hash;
  }

  /** Goes to the form and takes along what people looked for. */
  function ask(event?: MouseEvent) {
    event?.preventDefault();
    const about = articles.find(({ id }) => id === page)?.title;
    if (!question.trim()) setQuestion(search.trim() || (about ? `About “${about}”: ` : ""));
    setSentTo(undefined);
    // The form is back after the next paint, with the words in it.
    requestAnimationFrame(() => {
      const form = root.current?.querySelector("[data-help-contact]");
      form?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      const field = form?.querySelector("textarea");
      field?.focus({ preventScroll: true });
      field?.setSelectionRange(field.value.length, field.value.length);
    });
  }

  return (
    <div ref={root} id="help" data-hash-pages className="@container min-h-dvh w-full bg-background text-foreground">
      <style href="hash-pages" precedence="default">
        {hashPagesCss}
      </style>
      <a
        href="#help-main"
        onClick={(event) => {
          // The address says which article is open, so it must not change here.
          event.preventDefault();
          root.current?.querySelector("main")?.focus();
        }}
        className="sr-only z-50 rounded-md bg-primary text-sm font-medium text-primary-foreground outline-ring focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-6 px-4 text-sm text-muted-foreground sm:px-6">
          <a href="#help" className={`${quietLink} mr-auto flex min-w-0 items-center gap-2.5 text-base font-semibold tracking-tight text-foreground`}>
            <CompanyMark name={company} logo={logo} />
          </a>
          {links.map(({ label, href }, index) => (
            <a key={href} href={href} className={cn(quietLink, index < links.length - 1 && "max-[24rem]:hidden")}>
              {label}
            </a>
          ))}
        </div>
      </header>

      <main id="help-main" tabIndex={-1} className="mx-auto max-w-5xl px-4 outline-none sm:px-6">
        <div data-picture={picture ? "" : undefined} className="relative isolate mt-4 sm:mt-6">
          <div data-hash-home aria-hidden="true" className="absolute inset-0 -z-1 overflow-hidden rounded-xl bg-orange-soft">
            {picture && (
              <>
                <img src={picture} alt="" className="size-full object-cover" />
                {/* Keeps the white words readable on any photo. */}
                <span className="absolute inset-0 bg-black/55" />
              </>
            )}
          </div>
          <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
            <div data-hash-home className="pt-4 pb-7 @3xl:pt-10">
              <h1 tabIndex={-1} className="text-center text-4xl font-semibold tracking-tight text-balance outline-none in-data-picture:text-white sm:text-5xl">
                How can we help?
              </h1>
            </div>
            <HelpSearch articles={articles} searches={searches} search={search} onSearch={setSearch} onOpen={open} onAsk={() => ask()} />
            <div data-hash-home className="@3xl:h-6" />
          </div>
        </div>

        <div data-hash-home>
          {notice && (
            <p className="mt-4 flex items-start gap-3 rounded-lg bg-blue-soft px-4 py-3 text-sm leading-6 text-blue-ink">
              <svg viewBox="0 0 24 24" className="mt-1 size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7.5v5M12 16.3v.1" />
              </svg>
              <span className="min-w-0">
                {notice.text}{" "}
                <a href={`#${notice.article}`} className="rounded-sm font-medium underline decoration-current/40 underline-offset-4 outline-ring hover:decoration-current focus-visible:outline-2">
                  What you can do
                </a>
              </span>
            </p>
          )}
          <div className="mt-4 grid gap-4 @2xl:grid-cols-2">
            {topics.map((topic) => (
              <section key={topic.name} aria-label={topic.name} className="rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-3">
                <h2 className="flex items-center gap-3 p-2 text-lg font-semibold tracking-tight">
                  <TopicIcon {...topic} />
                  {topic.name}
                </h2>
                <ul className="mt-1">
                  {articles
                    .filter((article) => article.topic === topic.name)
                    .map(({ id, title }) => (
                      <li key={id}>
                        <a href={`#${id}`} className="group/link flex min-h-10 items-center justify-between gap-4 rounded-md px-3 py-2 text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2">
                          {title}
                          <svg viewBox="0 0 24 24" className="size-4 shrink-0 transition-transform group-hover/link:translate-x-0.5 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="m9 6 6 6-6 6" />
                          </svg>
                        </a>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        </div>

        {articles.map((article) => (
          <HelpArticleView key={article.id} article={article} articles={articles} topics={topics} email={contact.email} onAsk={ask} onFeedback={onFeedback && ((feedback) => onFeedback(article.id, feedback))} />
        ))}
        <HelpContact contact={contact} people={people} onSend={onSend} text={question} onText={setQuestion} sentTo={sentTo} onSent={setSentTo} />
      </main>
    </div>
  );
}

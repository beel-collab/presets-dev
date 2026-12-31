"use client";

import { useRef } from "react";
import { Alert } from "@/components/presets/alert";
import { CodeBlock } from "@/components/presets/code-block";
import { CopyButton } from "@/components/presets/copy-button";
import { DocsCode } from "@/components/presets/docs-site-code";
import { type Language, languages, useLanguage } from "@/components/presets/docs-site-language";
import type { DocsPage } from "@/components/presets/docs-site-types";
import { useReadingPlace } from "@/components/presets/hash-pages";
import { Markdown } from "@/components/presets/markdown";

/** The first page needs no name in the address. */
export const pageHref = (page: DocsPage, pages: DocsPage[]) => (page === pages[0] ? "#docs" : `#${page.id}`);

/** The address of one part, such as "keys-change-a-key". */
export const partId = (page: DocsPage, title: string) => `${page.id}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

/** The whole page as Markdown, with the samples in one language. */
function toMarkdown(page: DocsPage, language: Language) {
  const lang = languages.find(({ id }) => id === language)?.lang;
  const fence = (code: string, name = "") => `\`\`\`${name}\n${code}\n\`\`\``;
  const parts = page.parts.map(({ title, text, note, sample, answer, more }) =>
    [`## ${title}`, text, note && `> **${note.title}** ${note.text}`, sample && fence(sample[language], lang), answer && `${answer.title}:\n\n${fence(answer.code)}`, more].filter(Boolean).join("\n\n"),
  );
  return [`# ${page.title}`, page.intro, ...parts].join("\n\n");
}

/** One page out of all of them. All pages are in the HTML, and the address says which one shows. */
export function DocsPageView({ page, pages }: { page: DocsPage; pages: DocsPage[] }) {
  const root = useRef<HTMLElement>(null);
  const place = useReadingPlace(root);
  const language = useLanguage();
  const at = pages.indexOf(page);

  return (
    <article
      ref={root}
      {...(at === 0 ? { "data-hash-home": "" } : { "data-hash-page": "", id: page.id })}
      className="scroll-mt-40"
    >
      <div className="grid gap-x-12 @6xl:grid-cols-[minmax(0,1fr)_12rem]">
        <header>
          {/* On a phone the button comes after the first sentence, so it does not split it from the title. */}
          <div className="grid items-start gap-x-6 gap-y-4 @2xl:grid-cols-[minmax(0,1fr)_auto]">
            <h1 tabIndex={-1} className="text-3xl font-semibold tracking-tight text-balance outline-none sm:text-4xl">
              {page.title}
            </h1>
            <CopyButton value={toMarkdown(page, language)} size="sm" className="mt-1 justify-self-start noscript:hidden @max-2xl:order-last pointer-coarse:h-10">
              Copy page
            </CopyButton>
            <p className="max-w-2xl text-lg leading-8 text-pretty text-muted-foreground">{page.intro}</p>
          </div>
        </header>

        <nav
          aria-label="On this page"
          className="mt-8 flex-wrap items-baseline gap-x-5 rounded-xl bg-muted px-5 py-3 text-sm @lg:flex @6xl:block @6xl:sticky @6xl:top-24 @6xl:col-start-2 @6xl:row-span-2 @6xl:row-start-1 @6xl:mt-2 @6xl:self-start @6xl:bg-transparent @6xl:p-0 dark:@max-6xl:bg-card"
        >
          <p className="font-medium @6xl:px-3">On this page</p>
          <ul className="flex-wrap gap-x-5 @max-lg:mt-1 @lg:flex @6xl:mt-1.5 @6xl:block @6xl:space-y-0.5">
            {page.parts.map(({ title }) => (
              <li key={title}>
                <a
                  href={`#${partId(page, title)}`}
                  aria-current={place === partId(page, title) ? "location" : undefined}
                  className="block rounded-md py-1.5 underline decoration-foreground/30 underline-offset-4 outline-ring transition-colors hover:decoration-foreground focus-visible:outline-2 pointer-coarse:py-2 @6xl:px-3 @6xl:text-muted-foreground @6xl:no-underline @6xl:hover:text-foreground @6xl:aria-[current]:bg-purple-soft @6xl:aria-[current]:font-medium @6xl:aria-[current]:text-purple-ink"
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          {page.parts.map(({ title, text, note, sample, answer, more }) => (
            <section key={title} className="mt-12">
              <h2 id={partId(page, title)} tabIndex={-1} className="scroll-mt-32 text-xl font-semibold tracking-tight outline-none @4xl:scroll-mt-20">
                {title}
              </h2>
              <Markdown text={text} className="mt-3 text-base" />
              {note && (
                <Alert role="note" type={note.type} title={note.title} className="mt-5">
                  {note.text}
                </Alert>
              )}
              {sample && (
                <div className="mt-5">
                  <DocsCode sample={sample} />
                </div>
              )}
              {answer && <CodeBlock code={answer.code} lang="json" title={answer.title} className="mt-3" />}
              {more && <Markdown text={more} className="mt-5 text-base" />}
            </section>
          ))}
          <NextPages at={at} pages={pages} />
        </div>
      </div>
    </article>
  );
}

function NextPages({ at, pages }: { at: number; pages: DocsPage[] }) {
  const stops = [
    { page: pages[at - 1], label: "Previous" },
    { page: pages[at + 1], label: "Next" },
  ];
  return (
    <nav aria-label="Previous and next page" className="mt-16 grid gap-3 @2xl:grid-cols-2">
      {stops.map(
        ({ page, label }) =>
          page && (
            <a
              key={label}
              href={pageHref(page, pages)}
              className="rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-5 py-4 outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 data-next:text-right @2xl:data-next:col-start-2"
              data-next={label === "Next" || undefined}
            >
              <span className="block text-xs text-muted-foreground">{label}</span>
              <span className="mt-1 block text-base font-semibold">{page.name}</span>
            </a>
          ),
      )}
    </nav>
  );
}

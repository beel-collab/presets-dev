"use client";

import { useEffect, useMemo, useState } from "react";
import { CommandMenu } from "@/components/presets/command-menu";
import { pageHref, partId } from "@/components/presets/docs-site-page";
import type { DocsPage, DocsPart } from "@/components/presets/docs-site-types";
import { Kbd } from "@/components/presets/kbd";

/** Every word of a part, also the names in the code. "email.failed" is found as one word and as two. */
function wordsOf({ text, note, sample, answer, more }: DocsPart) {
  const all = [text, note?.title, note?.text, more, answer?.code, ...Object.values(sample ?? {})].join(" ").replace(/[^\p{L}\p{N}_.-]+/gu, " ");
  return `${all} ${all.replace(/[_.-]+/g, " ")}`;
}

/** Everything that can be found. */
function listAll(pages: DocsPage[]) {
  return {
    pageItems: pages.map((page) => ({ page, id: page.id, title: page.name, keywords: `${page.title} ${page.intro} ${page.words ?? ""}`, href: pageHref(page, pages) })),
    partItems: pages.flatMap((page) =>
      page.parts.map((part) => ({ id: partId(page, part.title), title: part.title, hint: page.name, keywords: wordsOf(part), href: `#${partId(page, part.title)}` })),
    ),
    groupNames: [...new Set(pages.map(({ group }) => group))],
  };
}

interface DocsSearchProps {
  product: string;
  pages: DocsPage[];
  onOpen: (href: string) => void;
}

/** Finds pages, parts of pages and names in the code. Opens with ⌘K, Ctrl K or /. */
export function DocsSearch({ product, pages, onOpen }: DocsSearchProps) {
  const { pageItems, partItems, groupNames } = useMemo(() => listAll(pages), [pages]);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      // In a field, and in another window that is open, / is only a letter.
      if (event.target instanceof Element && event.target.closest("input:not([type=radio]), textarea, select, [contenteditable], [role=dialog]")) return;
      event.preventDefault();
      setOpen(true);
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, []);

  const pageGroups = groupNames.map((title) => ({
    title,
    items: pageItems.filter(({ page }) => page.group === title).map(({ id, title, keywords, href }) => ({ id, title, keywords, onSelect: () => onOpen(href) })),
  }));
  const parts = { title: "In the pages", items: partItems.map(({ href, ...item }) => ({ ...item, onSelect: () => onOpen(href) })) };

  return (
    <CommandMenu
      open={open}
      onOpenChange={setOpen}
      onSearchChange={setSearch}
      placeholder={`Search ${product}`}
      groups={search.trim() ? [...pageGroups, parts] : pageGroups}
      trigger={
        <button
          type="button"
          className="flex h-8 min-w-8 cursor-pointer items-center gap-2.5 rounded-md border bg-card px-2.5 text-sm text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 noscript:hidden pointer-coarse:h-11 pointer-coarse:min-w-11 pointer-coarse:justify-center @2xl:w-64"
        >
          <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm2 9-4-4" />
          </svg>
          <span className="@max-2xl:sr-only">Search</span>
          <Kbd keys="mod+k" className="ml-auto @max-2xl:hidden" />
        </button>
      }
    />
  );
}

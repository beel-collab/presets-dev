"use client";

import { useRef } from "react";
import { TableOfContents } from "@/components/presets/table-of-contents";
import { Article, withPrefix } from "@/registry/examples/table-of-contents/sample";

const items = withPrefix("side-");

export default function TableOfContentsBasic() {
  const boxRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex h-[34rem] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-transparent bg-card shadow-(--shadow-box) md:flex-row">
      <TableOfContents items={items} scrollRef={boxRef} minutes={5} layout="bar" className="md:hidden" />
      <div className="hidden w-64 shrink-0 py-6 ps-6 md:block">
        <TableOfContents items={items} scrollRef={boxRef} minutes={5} />
      </div>
      <div ref={boxRef} tabIndex={0} role="group" aria-label="Article" className="min-w-0 flex-1 overflow-y-auto overscroll-contain outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2">
        <div className="px-5 py-6 sm:px-10">
          <Article prefix="side-" />
        </div>
      </div>
    </div>
  );
}

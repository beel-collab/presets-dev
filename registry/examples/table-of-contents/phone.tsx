"use client";

import { useRef } from "react";
import { TableOfContents } from "@/components/presets/table-of-contents";
import { Article, withPrefix } from "@/registry/examples/table-of-contents/sample";

const items = withPrefix("bar-");

export default function TableOfContentsPhone() {
  const boxRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex h-[32rem] w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-transparent bg-card shadow-(--shadow-box)">
      <TableOfContents items={items} scrollRef={boxRef} minutes={5} title="In this guide" layout="bar" />
      <div ref={boxRef} tabIndex={0} role="group" aria-label="Article on a phone" className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2">
        <div className="px-4 py-5">
          <Article prefix="bar-" />
        </div>
      </div>
    </div>
  );
}

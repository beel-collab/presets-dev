"use client";

import { useRef } from "react";
import { TableOfContents, useHeadings } from "@/components/presets/table-of-contents";

export default function TableOfContentsFound() {
  const boxRef = useRef<HTMLDivElement>(null);
  const items = useHeadings(boxRef);

  return (
    <div className="grid w-full max-w-2xl gap-6 sm:grid-cols-[12rem_1fr]">
      <TableOfContents items={items} scrollRef={boxRef} title="On-call rules" className="max-h-56" />
      <div ref={boxRef} tabIndex={0} role="group" aria-label="On-call rules text" className="h-56 overflow-y-auto rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-4 pb-4 text-sm leading-6 outline-ring focus-visible:outline-2">
        <div>
          <h2 id="rules-before" className="pt-4 text-base font-semibold">Before your week</h2>
          <p className="mt-1">Your week starts on Monday at nine. Check that alerts reach your phone, and read the notes of the person before you.</p>
          <h2 id="rules-alert" className="pt-4 text-base font-semibold">When an alert comes</h2>
          <p className="mt-1">Say in the channel that you have it. Go back to the last good version first, and look for the reason only when the site works again.</p>
          <h2 id="rules-after" className="pt-4 text-base font-semibold">Handing over</h2>
          <p className="mt-1">Write down what is still open, in a few lines. Talk to the next person for ten minutes, and take the afternoon off.</p>
        </div>
      </div>
    </div>
  );
}

"use client";

import { LiveCursors, LiveCursorsArea, LiveCursorsBar } from "@/components/presets/live-cursors";
import { useSamplePeople } from "./sample";

export default function LiveCursorsBasic() {
  const people = useSamplePeople();
  return (
    <LiveCursors people={people}>
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-transparent bg-card shadow-(--shadow-box)">
        <div className="flex items-center justify-between gap-3 border-b py-2 ps-4 pe-3">
          <p className="min-w-0 truncate text-sm font-medium">Report</p>
          <LiveCursorsBar />
        </div>
        <div tabIndex={0} role="region" aria-label="Report" className="h-[26rem] overflow-y-auto mask-b-from-[calc(100%-3.5rem)] outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2">
          <LiveCursorsArea className="px-5 pt-6 pb-14 sm:px-12">
            <Report />
          </LiveCursorsArea>
        </div>
      </div>
    </LiveCursors>
  );
}

function Report() {
  return (
    <article className="max-w-xl leading-7">
      <h3 data-live="title" className="text-2xl font-semibold text-balance">
        The API was slow on Tuesday
      </h3>
      <p data-live="date" className="mt-1 text-muted-foreground">
        December 8, 2026, from 14:10 until 15:02
      </p>
      <h4 className="mt-7 font-semibold">What we saw</h4>
      <p data-live="what">Opening a project took 6 seconds instead of 90 milliseconds. All of Europe saw it, and about one call in ten failed.</p>
      <h4 className="mt-6 font-semibold">How bad it was</h4>
      <p data-live="numbers">1,240 customers saw a slow page, and 38 wrote to us. Nobody lost data, and all builds that waited ran later.</p>
      <h4 className="mt-6 font-semibold">Why it happened</h4>
      <p data-live="why">At 14:05 we released a new search without an index. It read the whole table for each call, until the database had no room for other work.</p>
      <h4 className="mt-6 font-semibold">What we changed</h4>
      <p data-live="change">We went back to the version from before at 14:58. The search has an index now, and takes 12 milliseconds.</p>
      <h4 className="mt-6 font-semibold">Still to do</h4>
      <p data-live="todo">Set up an alert for slow calls. Test every new search with a full table. Write to the 38 customers, and tell them what happened.</p>
    </article>
  );
}

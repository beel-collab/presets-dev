"use client";

import { useState } from "react";
import { LiveCursors, LiveCursorsArea, LiveCursorsBar, type LivePoint, type LiveSelection } from "@/components/presets/live-cursors";

/** Both sides are you. What you do on the left arrives on the right, as it would on another computer. */
export default function LiveCursorsOwn() {
  const [point, setPoint] = useState<LivePoint | null>({ on: "second", x: 0.5, y: 1 });
  const [selection, setSelection] = useState<LiveSelection | null>({ on: "first", from: 4, to: 33 });
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-[3fr_2fr]">
      <LiveCursors people={[]}>
        <LiveCursorsArea onPointChange={setPoint} onSelectionChange={setSelection} className="rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-5">
          <p className="mb-3 text-sm text-muted-foreground">Move and select here</p>
          <Note />
        </LiveCursorsArea>
      </LiveCursors>
      <LiveCursors people={[{ id: "you", name: "Lena Hoff", point, selection }]}>
        <div className="rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-5">
          <LiveCursorsBar className="-mt-2 mb-1 justify-between" />
          <LiveCursorsArea className="pb-12">
            <Note />
          </LiveCursorsArea>
        </div>
      </LiveCursors>
    </div>
  );
}

function Note() {
  return (
    <div className="grid gap-3 leading-7">
      <p data-live="first">The password for the test account is with Owen until Friday. After that it is in the shared vault.</p>
      <p data-live="second">Please close your test projects when you are done, and write down what you found.</p>
    </div>
  );
}

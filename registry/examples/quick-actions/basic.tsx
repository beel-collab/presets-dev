"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { QuickActions } from "@/components/presets/quick-actions";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { photos } from "@/registry/examples/cover-flow/photos";

const icons = {
  person: "M15 20a6 6 0 0 0-12 0M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm9-3v6m3-3h-6",
  photo: "M4 6h16v13H4zM4 16l5-5 4 4 2.5-2.5L20 17M15.5 9.5h.01",
  note: "M5 4h14v10l-6 6H5zM13 20v-6h6M8.5 8.5h7M8.5 12h3",
  step: "M4 6.5 5.5 8 8 5M4 12.5 5.5 14 8 11M4 18.5 5.5 20 8 17M11.5 6.5H20M11.5 12.5H20M11.5 18.5H20",
};

const start = [
  { time: "10:15", name: "No more changes", note: "Only fixes go in after this" },
  { time: "12:30", name: "Test on staging", note: "Paige and Owen, one hour" },
  { time: "15:00", name: "Go live", note: "Sam presses the button" },
];

const ends = [
  { value: "works", label: "It works" },
  { value: "fails", label: "It fails" },
];

export default function QuickActionsBasic() {
  const [end, setEnd] = useState("works");
  const [plan, setPlan] = useState(start);
  const [news, setNews] = useState<{ text: string; again?: () => void }>({ text: "Thursday, January 14" });

  /** Stands in for your server. The page says what happens, because the menu is closed by then. */
  async function save(thing: string, finish?: () => void) {
    setNews({ text: `Adding the ${thing}` });
    await new Promise((done) => setTimeout(done, 900));
    if (end === "fails") return setNews({ text: `The ${thing} was not added.`, again: () => save(thing, finish) });
    finish?.();
    setNews({ text: `The ${thing} is there now` });
  }

  const actions = [
    { label: "Invite someone", icon: <Icon path={icons.person} />, onSelect: () => save("invitation") },
    { label: "Add a screenshot", icon: <Icon path={icons.photo} />, onSelect: () => save("screenshot") },
    { label: "Add a note", icon: <Icon path={icons.note} />, onSelect: () => save("note") },
    {
      label: "Add a step",
      icon: <Icon path={icons.step} />,
      disabled: plan.length > start.length,
      onSelect: () => save("step", () => setPlan([...start, { time: "16:00", name: "Look at the errors", note: "One hour after the release" }])),
    },
  ];

  return (
    <div className="grid w-full max-w-sm justify-items-center gap-5">
      <section aria-label="Release plan" className="relative h-120 w-full overflow-hidden rounded-2xl border border-transparent bg-card shadow-(--shadow-box)">
        <img src={photos.coast(768, 288)} alt="Steep green cliffs beside a beach and a turquoise sea" className="h-36 w-full object-cover" />
        <div className="p-4">
          <h3 className="text-xl font-semibold tracking-tight">Release 4.2</h3>
          <div className="mt-0.5 flex min-h-7 items-center gap-2 text-sm text-muted-foreground">
            <p role="status" className={news.again && "text-destructive"}>
              {news.text}
            </p>
            {news.again && (
              <Button variant="link" className="h-7 px-0.5 text-foreground" onClick={news.again}>
                Try again
              </Button>
            )}
          </div>
          <ol className="mt-4 space-y-3.5 pe-14 text-sm">
            {plan.map(({ time, name, note }) => (
              <li key={time} className="flex gap-4">
                <span className="w-10 shrink-0 text-muted-foreground tabular-nums">{time}</span>
                <span className="min-w-0">
                  <span className="block font-medium">{name}</span>
                  <span className="block truncate text-muted-foreground">{note}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        {/* On a real page, leave "absolute" out. Then it stays in the corner of the screen. */}
        <QuickActions className="absolute" label="Add to the release" actions={actions} />
      </section>
      <SegmentedControl aria-label="What happens when you add something" options={ends} value={end} onValueChange={setEnd} />
    </div>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

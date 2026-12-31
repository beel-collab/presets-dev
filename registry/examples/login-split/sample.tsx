"use client";

import { type CSSProperties, useRef, useState } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { ApprovalChanges } from "@/components/presets/approval";
import { BarChart } from "@/components/presets/bar-chart";
import { Button } from "@/components/presets/button";

// Sample content: a platform that adds servers. Show the one moment that shows best what your product does.
const week = [
  { label: "Mon", value: 18 },
  { label: "Tue", value: 20 },
  { label: "Wed", value: 21 },
  { label: "Thu", value: 20 },
  { label: "Fri", value: 26 },
];
const plan = { before: 32, after: 40 };

/** A small working piece of the product. The answer changes the chart above it. */
export function LoginSplitDemo() {
  const [answer, setAnswer] = useState<"yes" | "no">();
  const question = useRef<HTMLDivElement>(null);
  const saturday = answer === "yes" ? plan.after : plan.before;

  function choose(next?: "yes" | "no") {
    setAnswer(next);
    // The button that was pressed goes away, so the keyboard goes on with the next one.
    requestAnimationFrame(() => question.current?.querySelector("button")?.focus());
  }

  return (
    <section aria-labelledby="login-split-demo" className="m-auto w-full max-w-lg px-10 py-10">
      <h2 id="login-split-demo" className="text-2xl font-semibold tracking-tight text-balance">
        Friday afternoon, before a launch
      </h2>
      <p className="mt-1.5 text-sm text-pretty">The assistant has read the calendar and the traffic. You only have to say yes or no. Try it.</p>

      <div className="mt-8 rounded-2xl bg-card p-5 shadow-md">
        <p className="text-sm text-muted-foreground">Servers on Saturday</p>
        <AnimatedCounter value={saturday} className="mt-0.5 text-4xl font-semibold tracking-tight tabular-nums" />
        <BarChart label="Servers this week" data={[...week, { label: "Sat", value: saturday }]} highlight="Sat" style={{ "--chart-1": "color-mix(in oklab, var(--chart-2) 60%, var(--card))" } as CSSProperties} className="mt-5 h-44" />
      </div>

      {/* Always as high as the question, so nothing above it moves. */}
      <div ref={question} className="mt-4 min-h-68 text-sm">
        <div className="rounded-2xl bg-card p-5 shadow-md">
          <h3 className="font-semibold">Add 8 servers on Saturday?</h3>
          <p role="status" className="mt-1 text-pretty text-muted-foreground">
            {answer === "yes" ? "Done. They start on Saturday at 8." : answer === "no" ? "All right. It stays at 32." : "Your newsletter goes out at 9. Last time, pages were slow for an hour."}
          </p>
          {answer ? (
            <Button variant="secondary" className="mt-4" onClick={() => choose()}>
              Ask me again
            </Button>
          ) : (
            <>
              <ApprovalChanges
                className="mt-4"
                changes={[
                  { label: "Servers", before: "32", after: "40" },
                  { label: "Cost for the day", before: "$64", after: "$80" },
                ]}
              />
              <div className="mt-4 flex flex-wrap gap-2">
                {/* Quieter than the button to sign in, which is the one that counts on this page. */}
                <Button variant="secondary" onClick={() => choose("yes")}>
                  Add them
                </Button>
                <Button variant="ghost" onClick={() => choose("no")}>
                  No, keep 32
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

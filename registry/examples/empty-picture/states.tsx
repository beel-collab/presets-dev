"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { EmptyPicture } from "@/components/presets/empty-picture";
import { EmptyState } from "@/components/presets/empty-state";
import { SegmentedControl } from "@/components/presets/segmented-control";

const reviews = [
  { title: "Read the token once per request", from: "Owen Adams", age: "2 h" },
  { title: "Show the plan on the invoice page", from: "Paige Nash", age: "5 h" },
  { title: "Retry a failed webhook three times", from: "Sam Ortiz", age: "1 d" },
];

export default function EmptyPictureStates() {
  const [state, setState] = useState("loading");
  const [isLoading, setIsLoading] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  // Stands in for your server.
  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => {
      setState("list");
      setIsLoading(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, [isLoading]);

  function load() {
    setState("loading");
    setIsLoading(true);
    // The button goes away, so the focus goes to the top of the list.
    heading.current?.focus();
  }

  return (
    <div className="grid w-full justify-items-center gap-6">
      <section className="flex min-h-90 w-full max-w-md flex-col rounded-2xl bg-card shadow-(--shadow-box)">
        <h3 ref={heading} tabIndex={-1} className="border-b px-5 py-3.5 text-sm font-semibold outline-none">
          Reviews for you
        </h3>
        {state === "list" && (
          <ul className="divide-y px-5">
            {reviews.map(({ title, from, age }) => (
              <li key={title} className="flex items-baseline gap-3 py-3.5 text-sm">
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-pretty">{title}</span>
                  <span className="text-muted-foreground">{from}</span>
                </span>
                <span className="shrink-0 text-muted-foreground tabular-nums">{age}</span>
              </li>
            ))}
          </ul>
        )}
        {state === "loading" && <EmptyState className="pt-10 pb-8" art={<EmptyPicture kind="loading" />} title={<span role="status">Loading your reviews</span>} description="We look through 24 repositories." />}
        {state === "empty" && (
          <EmptyState
            className="pt-10 pb-8"
            art={<EmptyPicture kind="all-done" text="Look up the tax rate once" />}
            title="Nothing to review"
            description="New pull requests show up here."
            action={
              <Button variant="outline" size="sm" onClick={load}>
                Check again
              </Button>
            }
          />
        )}
        {state === "error" && (
          <EmptyState
            kind="error"
            className="pt-10 pb-8"
            art={<EmptyPicture kind="error" text="Reviews" />}
            title="Your reviews did not load"
            description="The server gave no answer. Nothing is lost."
            action={
              <Button variant="outline" size="sm" onClick={load}>
                Try again
              </Button>
            }
          />
        )}
      </section>
      <SegmentedControl
        aria-label="Show it while"
        value={state}
        onValueChange={(next) => {
          setIsLoading(false);
          setState(next);
        }}
        options={[
          { value: "list", label: "List" },
          { value: "loading", label: "Loading" },
          { value: "empty", label: "Empty" },
          { value: "error", label: "Error" },
        ]}
      />
    </div>
  );
}

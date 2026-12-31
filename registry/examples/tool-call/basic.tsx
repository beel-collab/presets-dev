"use client";

import { useEffect, useState } from "react";
import { type ToolCallData, ToolCallGroup } from "@/components/presets/tool-call";
import { AppLogo } from "@/registry/examples/logos/app-logo";

const found: ToolCallData[] = [
  {
    id: "issues",
    icon: <AppLogo app="linear" />,
    label: "Read the project Release 4.12",
    result: "2 of 14 issues are still open.",
    startedAt: 0,
    endedAt: 760,
    input: { project: "Release 4.12", state: "open" },
    output: "PRE-311  Keep the tax rate for one hour\nPRE-318  Update the docs for the new checkout",
  },
  {
    id: "pulls",
    icon: <AppLogo app="github" />,
    label: "Searched the pull requests",
    result: "#482 has the fix, and waits for a review.",
    startedAt: 760,
    endedAt: 1960,
    input: { repository: "presets/web", milestone: "4.12" },
    output: { number: 482, title: "Look up the tax rate once", checks: "All 148 pass", review: "Not started" },
  },
];
const errors = { id: "errors", icon: <AppLogo app="sentry" />, input: { release: "4.12", since: "Yesterday" }, startedAt: 1960 };

export default function ToolCallBasic() {
  const [status, setStatus] = useState<"failed" | "running" | "done">("failed");

  // Stands in for your server.
  useEffect(() => {
    if (status !== "running") return;
    const timer = setTimeout(() => setStatus("done"), 1800);
    return () => clearTimeout(timer);
  }, [status]);

  const last: ToolCallData = {
    failed: { ...errors, label: "Could not read the new errors", endedAt: 6960, error: "The sign-in for this tool ran out.", onRetry: () => setStatus("running") },
    running: { ...errors, label: "Reading the new errors", startedAt: undefined },
    done: { ...errors, label: "Read the new errors", result: "No new errors since yesterday.", endedAt: 3760, output: { new_errors: 0, people_affected: 0 } },
  }[status];

  return (
    <div className="grid w-full max-w-lg gap-5 text-sm">
      <p className="ms-auto w-fit rounded-2xl bg-secondary px-4 py-2.5">Can we release 4.12 today?</p>
      <div className="grid gap-2">
        <ToolCallGroup defaultOpen label="Used 3 tools" calls={[...found, { ...last, status }]} />
        <p className="leading-6">
          Almost, one review is missing. Pull request #482 fixes the slow checkout and nobody has read it yet.{" "}
          {status === "done" ? "There are no new errors, so you can release after that." : "I could not check yet if there are new errors."}
        </p>
      </div>
    </div>
  );
}

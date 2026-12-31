"use client";

import { useEffect, useState } from "react";
import { type AgentStep, AgentSteps } from "@/components/presets/agent-steps";
import { Button } from "@/components/presets/button";
import { Input } from "@/components/presets/input";

const plan: AgentStep[] = [
  { id: "1", title: "Read how people sign in today" },
  { id: "2", title: "Add a table for passkeys to the database" },
  { id: "3", title: "Build the page where people add a passkey" },
  { id: "4", title: "Test signing in with a passkey and without" },
  { id: "5", title: "Open a pull request" },
];

export default function AgentStepsBasic() {
  const [steps, setSteps] = useState(plan);
  const [state, setState] = useState<"draft" | "asking" | "planning" | "working" | "done">("draft");
  const [wish, setWish] = useState("");

  // Stands in for your server. In a real app, your agent tells you when each step starts and ends.
  useEffect(() => {
    if (state !== "working") return;
    const at = steps.findIndex(({ status }) => status !== "done");
    const running = steps[at]?.status === "running";
    const timer = setTimeout(
      () => {
        if (at < 0) return setState("done");
        const change = running ? { status: "done" as const, endedAt: Date.now() } : { status: "running" as const, startedAt: Date.now() };
        setSteps(steps.map((step, index) => (index === at ? { ...step, ...change } : step)));
      },
      running ? 1600 : 0,
    );
    return () => clearTimeout(timer);
  }, [state, steps]);

  // Stands in for your server. A real agent writes a new plan from the wish.
  useEffect(() => {
    if (state !== "planning") return;
    const timer = setTimeout(() => {
      setSteps((now) => [...now, { id: `wish-${now.length}`, title: wish }]);
      setWish("");
      setState("draft");
    }, 1400);
    return () => clearTimeout(timer);
  }, [state, wish]);

  function start() {
    // Steps without words are left out.
    setSteps(steps.filter(({ title }) => title.trim()));
    setState("working");
  }

  return (
    <AgentSteps
      className="max-w-lg"
      title="Let people sign in with a passkey"
      goal="One pull request for you to read. Passwords keep working, and nothing goes live."
      steps={steps}
      draft={state === "draft"}
      onStepsChange={setSteps}
    >
      {state === "draft" && (
        <>
          <Button variant="secondary" onClick={() => setState("asking")}>
            Ask for changes
          </Button>
          <Button onClick={start} disabled={!steps.some(({ title }) => title.trim())}>
            Start
          </Button>
        </>
      )}
      {(state === "asking" || state === "planning") && (
        <form
          className="flex w-full flex-wrap justify-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (wish.trim()) setState("planning");
          }}
          onKeyDown={(event) => event.key === "Escape" && setState("draft")}
        >
          <Input autoFocus className="basis-full" aria-label="What should be different?" placeholder="What should be different?" value={wish} readOnly={state === "planning"} onChange={(event) => setWish(event.target.value)} />
          <Button variant="ghost" disabled={state === "planning"} onClick={() => setState("draft")}>
            Cancel
          </Button>
          <Button type="submit" loading={state === "planning"}>
            Plan again
          </Button>
        </form>
      )}
      {state === "working" && (
        <Button variant="secondary" onClick={() => setState("draft")}>
          Stop and edit
        </Button>
      )}
      {state === "done" && (
        <Button
          variant="secondary"
          onClick={() => {
            setSteps(plan);
            setState("draft");
          }}
        >
          Start over
        </Button>
      )}
    </AgentSteps>
  );
}

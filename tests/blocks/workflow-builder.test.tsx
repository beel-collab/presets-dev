import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { WorkflowBuilder, type WorkflowKind, type WorkflowResult, type WorkflowStep } from "@/components/presets/workflow-builder";
import { findProblem, getSources, toMentions, toSaved } from "@/components/presets/workflow-builder-values";
import Basic from "@/registry/examples/workflow-builder/basic";
import Broken from "@/registry/examples/workflow-builder/broken";
import Empty from "@/registry/examples/workflow-builder/empty";

const kinds: WorkflowKind[] = [
  { id: "mail", name: "New email", about: "", icon: null, starts: true, fields: [{ id: "to", label: "Sent to" }], gives: [{ id: "text", name: "Email text" }] },
  { id: "ask", name: "Ask AI", about: "", icon: null, fields: [{ id: "job", label: "Job", type: "long" }], gives: [{ id: "answer", name: "Answer" }] },
];
const steps: WorkflowStep[] = [
  { id: "a", kind: "mail", values: { to: "help" } },
  { id: "b", kind: "ask", values: { job: "Sum up {{a.text}} please" } },
  { id: "c", kind: "ask", values: { job: "Translate {{b.answer}}" } },
];
const usual = { name: "Flow", steps, kinds, onSave: vi.fn(async () => {}) };
const button = (name: string | RegExp) => screen.getByRole("button", { name });

test("the examples open", () => {
  for (const Example of [Basic, Broken, Empty]) render(<Example />);
  expect(screen.getAllByText("What starts it?").length).toBe(1);
});

test("adds a step between two others, and saves exactly that", async () => {
  const onSave = vi.fn(async () => {});
  render(<WorkflowBuilder {...usual} onSave={onSave} />);
  await userEvent.click(button("Add a step after step 1"));
  await userEvent.click(await screen.findByRole("menuitem", { name: /Ask AI/ }));
  await userEvent.type(await screen.findByLabelText("Job"), "Hello");
  await userEvent.click(button("Save"));
  const [sent, ready] = onSave.mock.calls[0] as unknown as [WorkflowStep[], boolean];
  expect(sent.map(({ id }) => id)).toEqual(["a", expect.stringMatching(/^step-/), "b", "c"]);
  expect(sent[1].values).toEqual({ job: "Hello" });
  expect(ready).toBe(true);
  expect(await screen.findByText("Saved")).toBeTruthy();
});

test("a step that uses something later says so, and the test does not start", async () => {
  const onTest = vi.fn(async () => {});
  render(<WorkflowBuilder {...usual} steps={[steps[0], steps[2], steps[1]]} onTest={onTest} />);
  expect(screen.getByText(/but that comes later/)).toBeTruthy();
  await userEvent.click(button("Test"));
  expect(onTest).not.toHaveBeenCalled();
  expect(screen.getByRole("alert").textContent).toBe("Finish step 2 first.");
});

test("shows what each step gave, and drops what is no longer true after a change", async () => {
  let tell: (result: WorkflowResult) => void = () => {};
  let finish = () => {};
  const onTest = vi.fn((_: WorkflowStep[], report: typeof tell) => ((tell = report), new Promise<void>((resolve) => (finish = resolve))));
  render(<WorkflowBuilder {...usual} onTest={onTest} />);
  await userEvent.click(button("Test"));
  act(() => {
    tell({ step: "a", state: "done", text: "One email" });
    tell({ step: "b", state: "failed", text: "Too long" });
    finish();
  });
  expect(await screen.findByText("Step 2 failed")).toBeTruthy();
  await userEvent.click(button(/Step 2,\s*Ask AI/));
  await userEvent.type(screen.getByLabelText("Job"), "!");
  expect(screen.queryByText("Too long")).toBeNull();
  expect(screen.getByText("One email")).toBeTruthy();
});

test("a change during a test stops it, and late answers do not count", async () => {
  let tell: (result: WorkflowResult) => void = () => {};
  let signal: AbortSignal | undefined;
  render(<WorkflowBuilder {...usual} onTest={(_, report, stop) => ((tell = report), (signal = stop), new Promise(() => {}))} />);
  await userEvent.click(button("Test"));
  await userEvent.click(button(/Step 3,\s*Ask AI/));
  await userEvent.click(button("Remove Ask AI"));
  expect(signal?.aborted).toBe(true);
  act(() => tell({ step: "a", state: "done", text: "Late" }));
  expect(screen.queryByText("Late")).toBeNull();
  await waitFor(() => expect(document.activeElement?.textContent).toBe("Undo"));
  await userEvent.keyboard("{Enter}");
  expect(button(/Step 3,\s*Ask AI/)).toBeTruthy();
});

test("says when it was not saved, and keeps the changes", async () => {
  render(<WorkflowBuilder {...usual} onSave={() => { throw new Error("no"); }} />);
  await userEvent.click(button(/Step 3,\s*Ask AI/));
  await userEvent.click(button("Remove Ask AI"));
  await userEvent.click(button("Save"));
  expect(await screen.findByText(/^Not saved/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Step 3/ })).toBeNull();
});

test("names of results go into the text and come back the same", () => {
  const sources = getSources(steps, kinds);
  expect(sources.map(({ name }) => name)).toEqual(["Email text", "Answer (step 2)", "Answer (step 3)"]);
  const saved = "Use {{b.answer}}, then {{gone.x}}.";
  expect(toMentions(saved, sources).text).toBe("Use @Answer (step 2), then @something that is gone.");
  expect(toSaved(toMentions(saved, sources))).toBe(saved);
  expect(findProblem([steps[0], { ...steps[1], values: { job: "{{gone.x}}" } }], 1, kinds)).toMatch(/gone/);
});

test("says so when the steps did not load, and offers another try", async () => {
  const onRetry = vi.fn();
  const { rerender } = render(<WorkflowBuilder name="Bugs" failed onRetry={onRetry} kinds={kinds} onSave={async () => {}} />);
  expect(screen.getByText("The steps did not load")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(onRetry).toHaveBeenCalledOnce();
  rerender(<WorkflowBuilder name="Bugs" failed kinds={kinds} onSave={async () => {}} />);
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
});

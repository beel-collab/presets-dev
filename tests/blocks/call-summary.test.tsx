import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { CallSummary } from "@/components/presets/call-summary";
import type { Call, CallPoint } from "@/components/presets/call-summary-parts";

const call: Call = { title: "Plan the market", at: "2026-12-17T09:00:00Z", seconds: 20, people: [{ id: "lena", name: "Lena Hoff" }], turns: [{ id: "1", speaker: "lena", from: 0, to: 20, text: "I will book the square." }] };
const points: CallPoint[] = [{ id: "square", kind: "task", text: "Book the square", turn: "1", owner: "lena" }];
const usual = { call, summary: "Lena books the square.", points };
const box = () => screen.getByRole("checkbox", { name: "Book the square" });
const isDone = () => box().getAttribute("aria-checked") === "true";

test("saves a task, and one that was not saved goes back and says so", async () => {
  const onTaskChange = vi.fn<(task: CallPoint) => Promise<unknown>>(async () => {});
  render(<CallSummary {...usual} onTaskChange={onTaskChange} />);
  await userEvent.click(box());
  expect(onTaskChange).toHaveBeenCalledExactlyOnceWith({ ...points[0], isDone: true });
  onTaskChange.mockImplementation(() => { throw new Error("no"); });
  await userEvent.click(box());
  expect(await screen.findByText("That was not saved. Try again.")).toBeTruthy();
  expect(isDone()).toBe(true);
});

test("the same points in a new list do not undo a change", async () => {
  const { rerender } = render(<CallSummary {...usual} onTaskChange={async () => {}} />);
  await userEvent.click(box());
  rerender(<CallSummary {...usual} points={points.map((point) => ({ ...point }))} onTaskChange={async () => {}} />);
  expect(isDone()).toBe(true);
});

test("a late failure does not undo a newer change", async () => {
  const answers: { resolve: () => void; reject: () => void }[] = [];
  const onTaskChange = vi.fn(() => new Promise<void>((resolve, reject) => answers.push({ resolve, reject })));
  render(<CallSummary {...usual} onTaskChange={onTaskChange} />);
  for (let press = 0; press < 3; press++) await userEvent.click(box());
  answers[0].reject();
  await waitFor(() => expect(answers.length).toBe(2));
  expect(isDone()).toBe(true);
  answers[1].resolve();
  await waitFor(() => expect(answers.length).toBe(3));
  answers[2].reject();
  // The second change is what the server has.
  await waitFor(() => expect(isDone()).toBe(false));
});

test("without points it says that the summary is being written, and a call without words can play", async () => {
  render(<CallSummary call={{ ...call, turns: [], seconds: 0 }} onTaskChange={vi.fn()} />);
  expect(screen.getByText("Writing the summary")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Play without sound" }));
  expect(screen.getByText("Nobody said anything in this call.")).toBeTruthy();
  expect(document.body.innerHTML).not.toContain("NaN");
});

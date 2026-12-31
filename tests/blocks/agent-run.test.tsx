import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AgentRun, type AgentRunData } from "@/components/presets/agent-run";

const run: AgentRunData = { id: "a", task: "Translate the menu", state: "asking", steps: [{ id: "1", title: "Read the menu", status: "asking" }], ask: { id: "x", kind: "question", question: "Which language?", options: [{ label: "French" }] } };
const no = () => {
  throw new Error("no");
};
/** Keys and presses do nothing in the first moment, so nobody answers by accident. */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 450)));

test("sends the answer in the words of the person, once", async () => {
  const onAnswer = vi.fn(async () => {});
  render(<AgentRun run={run} onAnswer={onAnswer} />);
  await settle();
  await userEvent.type(screen.getByRole("textbox", { name: "Your own answer" }), " Dutch ");
  await userEvent.dblClick(screen.getByRole("button", { name: "Answer" }));
  expect(onAnswer).toHaveBeenCalledExactlyOnceWith({ text: "Dutch" });
});

test("says when an answer was not sent, and keeps it", async () => {
  render(<AgentRun run={run} onAnswer={no} />);
  await settle();
  await userEvent.type(screen.getByRole("textbox", { name: "Your own answer" }), "Dutch{Enter}");
  expect(await screen.findByText("Your answer was not sent. Try again.")).toBeTruthy();
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Your own answer" }).value).toBe("Dutch");
});

test("says when the run did not go on, until it does", async () => {
  const usual = { onAnswer: async () => {}, onContinue: () => Promise.reject(new Error("no")) };
  const { rerender } = render(<AgentRun run={{ ...run, state: "stopped", ask: undefined }} {...usual} />);
  await userEvent.click(screen.getByRole("button", { name: "Go on" }));
  expect(await screen.findByText("It did not go on. Try again.")).toBeTruthy();
  rerender(<AgentRun run={{ ...run, state: "running", ask: undefined }} {...usual} />);
  expect(screen.queryByText("It did not go on. Try again.")).toBeNull();
});

test("two quick presses start it only once", async () => {
  const onRestart = vi.fn(() => new Promise(() => {}));
  render(<AgentRun run={{ ...run, state: "done", ask: undefined }} onAnswer={async () => {}} onRestart={onRestart} />);
  await userEvent.dblClick(screen.getByRole("button", { name: "Run again" }));
  expect(onRestart).toHaveBeenCalledTimes(1);
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { TestResults, type TestResultsProps } from "@/components/presets/test-results";
import type { TestCase } from "@/components/presets/test-results-sums";

const answer = (text: string) => ({ text, time: 1, cost: 0.001 });
const one = (id: string, more: Partial<TestCase> = {}): TestCase => ({ id, topic: "Delivery", question: `Question ${id}`, checks: [{ label: "Says no", before: true, after: false }], before: answer("No"), after: answer("Yes"), ...more });
const usual: TestResultsProps = { cases: [one("1"), one("2")], versions: { before: "Old", after: "New" }, onVerdict: async () => {} };
const button = (name: string) => screen.getByRole("button", { name });

test("tells who decided what, and reads out the new total only after it is saved", async () => {
  let finish = () => {};
  const onVerdict = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<TestResults {...usual} onVerdict={onVerdict} />);
  await userEvent.click(button("Count it as right"));
  await vi.waitFor(() => expect(onVerdict).toHaveBeenCalledExactlyOnceWith("1", "right"));
  expect(screen.queryByText(/^Counts as right now/)).toBeNull();
  finish();
  expect(await screen.findByText("Counts as right now. 1 of 2 are right.")).toBeTruthy();
});

test("when two quick decisions both fail, it goes back to what was saved", async () => {
  const onVerdict = vi.fn(() => Promise.reject(new Error("no")));
  render(<TestResults {...usual} onVerdict={onVerdict} />);
  await userEvent.dblClick(button("Count it as right"));
  expect(await screen.findByText("That was not saved. Try again.")).toBeTruthy();
  expect(onVerdict).toHaveBeenCalledTimes(2);
  expect(button("Count it as right")).toBeTruthy();
});

test("new results keep a decision and the question people read", async () => {
  const { rerender } = render(<TestResults {...usual} />);
  await userEvent.click(screen.getByRole("button", { name: /Question 2/ }));
  await userEvent.click(button("Count it as right"));
  rerender(<TestResults {...usual} cases={[one("1"), one("2")]} />);
  expect(button("Go back to what the checks say")).toBeTruthy();
  rerender(<TestResults {...usual} cases={[one("1"), one("2", { verdict: "right" }), one("3")]} />);
  expect(screen.getByRole("button", { name: /Question 2/ }).getAttribute("aria-expanded")).toBe("true");
});

test("without cases it shows gray shapes", () => {
  render(<TestResults {...usual} cases={undefined} />);
  expect(screen.getByText("Loading the results")).toBeTruthy();
});

test("a question without an answer says why, and can be asked again", async () => {
  const silent = one("1", { after: { text: "", time: 30, cost: 0, problem: "Nothing within 30 seconds." } });
  const onRunAgain = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(one("1", { checks: [{ label: "Says no", before: true, after: true }], after: answer("No") }));
  render(<TestResults {...usual} cases={[silent, one("2")]} onRunAgain={onRunAgain} />);
  expect(screen.getByRole("button", { name: /Question 1/ }).textContent).toContain("No answer");
  expect(screen.getByText("Nothing within 30 seconds.")).toBeTruthy();
  await userEvent.click(button("Ask again"));
  expect(await screen.findByText("Still no answer. Try again later.")).toBeTruthy();
  await userEvent.click(button("Ask again"));
  expect(await screen.findByText("The answer is right.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Ask again" })).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: /Question 1/ }));
});

import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { FeatureVoting } from "@/components/presets/feature-voting";
import Basic from "@/registry/examples/feature-voting/basic";
import OnlyButton from "@/registry/examples/feature-voting/button";

const feature = { id: "a", title: "Dark maps", votes: 9 };
const button = () => screen.getByRole("button", { name: /Dark maps/ });
const press = async () => act(async () => void fireEvent.click(button()));

test("counts a vote at once and takes it back", async () => {
  const onVote = vi.fn();
  render(<FeatureVoting features={[feature]} onVote={onVote} />);
  await press();
  expect(button().textContent).toContain("10");
  expect(button().getAttribute("aria-pressed")).toBe("true");
  await press();
  expect(button().textContent).toContain("9");
  expect(onVote.mock.calls).toEqual([["a", true], ["a", false]]);
});

test("a vote that fails goes back and says so", async () => {
  render(<FeatureVoting features={[feature]} onVote={() => Promise.reject(new Error("no"))} />);
  await press();
  expect(button().getAttribute("aria-pressed")).toBe("false");
  expect(screen.getByRole("alert").textContent).toContain("not saved");
});

test("new numbers from the server are not counted twice", async () => {
  const { rerender } = render(<FeatureVoting features={[feature]} onVote={() => {}} />);
  await press();
  rerender(<FeatureVoting features={[{ ...feature, votes: 14, voted: true }]} onVote={() => {}} />);
  expect(button().textContent).toContain("14");
});

test("two quick presses save only what is needed", async () => {
  let done = () => {};
  const onVote = vi.fn(() => new Promise<void>((resolve) => (done = resolve)));
  render(<FeatureVoting features={[feature]} onVote={onVote} />);
  await press();
  await press();
  await press();
  await act(async () => done());
  expect(onVote).toHaveBeenCalledTimes(1);
  expect(button().getAttribute("aria-pressed")).toBe("true");
});

test("a feature that is done takes no votes, and the button works alone", () => {
  render(<Basic />);
  expect(screen.queryByRole("button", { name: /Dark mode/ })).toBeNull();
  expect(screen.queryByRole("button", { name: /smart watches/ })).toBeNull();
  render(<OnlyButton />);
  fireEvent.click(screen.getByRole("button", { name: /Repeat a task/ }));
  expect(screen.getByRole("button", { name: /Repeat a task/ }).textContent).toContain("89");
});

test("the tabs show one state each, and a vote stays when the tab changes", async () => {
  const features = [feature, { id: "b", title: "Export", votes: 4, state: "planned" as const }, { id: "c", title: "Fax", votes: 1, state: "declined" as const }];
  const { rerender } = render(<FeatureVoting tabs features={features} onVote={() => {}} />);
  expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["All3", "Planned1", "Not planned1"]);
  await press();
  fireEvent.click(screen.getByRole("tab", { name: /^Planned/ }));
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  fireEvent.click(screen.getByRole("tab", { name: /^Not planned/ }));
  expect(screen.queryByRole("button")).toBeNull();
  // The last declined feature goes away, so its tab does too.
  rerender(<FeatureVoting tabs features={features.slice(0, 2)} onVote={() => {}} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(button().getAttribute("aria-pressed")).toBe("true");
});

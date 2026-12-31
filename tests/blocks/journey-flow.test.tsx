import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { type Journey, JourneyFlow } from "@/components/presets/journey-flow";
import { countJourneys, stopKey, traceStop } from "@/components/presets/journey-flow-sums";
import Basic from "@/registry/examples/journey-flow/basic";

const journeys: Journey[] = [
  { screens: ["Home", "Cart", "Paid", "Home"], people: 50 },
  { screens: ["Home", "Cart"], people: 30 },
  { screens: ["Home"], people: 10 },
  { screens: ["Offers", "Cart", "Paid"], people: 10 },
];

test("counts who leaves, and reaching the goal is not leaving", () => {
  const flow = countJourneys(journeys, { depth: 5, most: 4, goal: "Paid" });
  expect(flow.total).toBe(100);
  expect(flow.steps.map((list) => list.map(({ screen: name, people, left }) => [name, people, left]))).toEqual([
    [["Home", 90, 10], ["Offers", 10, 0]],
    [["Cart", 90, 30]],
    [["Paid", 60, 0]],
  ]);
  // Only the people who came from Offers, two steps before.
  const { sums, goal } = traceStop(flow, stopKey(0, "Offers"));
  expect([sums.get(stopKey(1, "Cart")), sums.get(stopKey(2, "Paid")), goal]).toEqual([10, 10, 10]);
});

test("small screens are added up, and a way that goes on is not over", () => {
  const many = ["A", "B", "C", "D", "Paid"].map((name, index) => ({ screens: [name, "Next"], people: 10 - index }));
  const { steps } = countJourneys(many, { depth: 1, most: 2, goal: "Paid" });
  expect(steps[0].map(({ screen: name, people, left }) => [name, people, left])).toEqual([["A", 10, 0], ["B", 9, 0], ["Paid", 6, 0], [undefined, 15, 0]]);
});

test("the arrows move through the steps, and a screen opens with its numbers", async () => {
  render(<JourneyFlow journeys={journeys} goal="Paid" />);
  expect(screen.getByText("60%")).toBeTruthy();
  screen.getByRole("button", { name: "Home 90 people 11% leave" }).focus();
  await userEvent.keyboard("{ArrowRight}{Enter}");
  expect(screen.getByRole("heading", { name: "Cart at step 2" })).toBeTruthy();
  expect(screen.getByText(/33% of them left the app\. 67% got to “Paid”/)).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Show all ways" }));
  expect(screen.getByRole("heading", { name: "Where most people leave" })).toBeTruthy();
  // On a phone only the 50 is seen, so it never touches the next step. Both numbers are always said.
  await userEvent.click(screen.getByRole("button", { name: "Home 90 people 11% leave" }));
  expect(screen.getByRole("button", { name: "Paid 50 of 60 people" })).toBeTruthy();
});

test("loading, failing, nothing, and the example", async () => {
  const onRetry = vi.fn();
  const { rerender } = render(<JourneyFlow />);
  expect(screen.getByText("Loading the ways")).toBeTruthy();
  rerender(<JourneyFlow failed onRetry={onRetry} />);
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(onRetry).toHaveBeenCalledOnce();
  rerender(<JourneyFlow journeys={[]} />);
  expect(screen.getByText("Nobody was here yet")).toBeTruthy();
  render(<Basic />);
});

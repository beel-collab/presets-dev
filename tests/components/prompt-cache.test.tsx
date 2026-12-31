import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { PromptCache } from "@/components/presets/prompt-cache";
import Basic from "@/registry/examples/prompt-cache/basic";
import Live from "@/registry/examples/prompt-cache/live";

const price = { read: 10, cached: 1, stored: 12 };
const parts = [
  { name: "Files", tokens: 60_000 },
  { name: "Chat", tokens: 40_000 },
];

test("it works out the cost of each request and what the cache saved", () => {
  render(<PromptCache price={price} requests={[{ id: "a", name: "One", parts, cached: 0, stored: 100_000 }, { id: "b", name: "Two", parts, cached: 80_000 }]} />);
  // 1.20 and 0.28, where both would have been 1.00.
  expect(screen.getByText("26% saved")).toBeTruthy();
  expect(screen.getByText("$1.48 instead of $2.00 for all prompts")).toBeTruthy();
  const second = screen.getAllByRole("listitem")[1];
  expect(within(second).getByText("80% from the cache")).toBeTruthy();
  expect(within(second).getByText("$0.28")).toBeTruthy();
});

test("the cache fills the parts from the start", () => {
  const { container } = render(<PromptCache price={price} requests={[{ id: "b", name: "Two", parts, cached: 80_000 }]} />);
  expect([...container.querySelectorAll<HTMLElement>("li [style*='flex-grow'] > :first-child")].map(({ style }) => style.width)).toEqual(["100%", "50%"]);
});

test("a first request alone can cost more", () => {
  render(<PromptCache price={price} requests={[{ id: "a", name: "One", parts, cached: 0, stored: 100_000 }]} />);
  expect(screen.getByText("20% more so far")).toBeTruthy();
});

test("the examples and an empty one", () => {
  render(<><Basic /><Live /><PromptCache price={price} requests={[]} /></>);
  fireEvent.click(screen.getByRole("button", { name: "Ask another question" }));
  expect(screen.getByText("Question 2")).toBeTruthy();
  expect(screen.getByText("No requests yet")).toBeTruthy();
});

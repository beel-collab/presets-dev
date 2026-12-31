import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { UsageBilling } from "@/components/presets/usage-billing";

const part = { name: "Calls", unit: "minutes", price: 100, pack: 1, included: 10, daily: [5, 10] };

test("adds up what was used, without a limit that nobody set", () => {
  render(<UsageBilling month="2026-12" base={1000} parts={[part]} />);
  expect(screen.getAllByText("$15.00").length).toBeGreaterThan(0);
  expect(screen.queryByText(/limit/)).toBeNull();
});

test("without data it shows gray shapes, and a problem when loading failed", () => {
  const { rerender } = render(<UsageBilling month="2026-12" base={0} />);
  expect(screen.getByText("Loading the usage")).toBeTruthy();
  rerender(<UsageBilling month="2026-12" base={0} failed />);
  expect(screen.getByText("The usage did not load")).toBeTruthy();
});

test("nothing used yet is not a crash", () => {
  render(<UsageBilling month="2026-12" base={0} parts={[]} />);
  expect(screen.getByText("Nothing used yet")).toBeTruthy();
});

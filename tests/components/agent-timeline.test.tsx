import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AgentTimeline } from "@/components/presets/agent-timeline";
import StatusBasic from "@/registry/examples/agent-status/basic";
import Basic from "@/registry/examples/agent-timeline/basic";
import Live from "@/registry/examples/agent-timeline/live";

let seen: () => void;
beforeEach(() => {
  vi.useFakeTimers();
  const calls: (() => void)[] = [];
  seen = () => act(() => calls.forEach((call) => call()));
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(call: (entries: { isIntersecting: boolean }[]) => void) {
        calls.push(() => call([{ isIntersecting: true }]));
      }
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("an agent whose last try failed can be started again, and the focus stays on its row", () => {
  const onRunAgain = vi.fn();
  const failed = { state: "failed" as const, label: "No connection", startedAt: 0, endedAt: 4000 };
  const works = { state: "running" as const, startedAt: 5000, endedAt: 9000 };
  const agents = [
    { id: "a", name: "Tests", spans: [failed] },
    { id: "b", name: "Docs", spans: [failed, works] },
  ];
  const { rerender } = render(<AgentTimeline agents={agents} />);
  expect(screen.queryByRole("button", { name: /Try again/ })).toBeNull();
  rerender(<AgentTimeline agents={agents} onRunAgain={onRunAgain} />);
  fireEvent.click(screen.getByRole("button", { name: "Try again: Tests" }));
  expect(onRunAgain).toHaveBeenCalledExactlyOnceWith("a");
  expect(document.activeElement?.textContent).toContain("Tests");
  expect(screen.queryByRole("button", { name: "Try again: Docs" })).toBeNull();
});

test("the example goes from failed to done", async () => {
  render(<Basic />);
  fireEvent.click(screen.getByRole("button", { name: "Try again: Screenshots" }));
  expect(screen.getAllByText(/taking pictures/).length).toBeGreaterThan(0);
  for (let step = 0; step < 40; step++) await act(() => vi.advanceTimersByTimeAsync(250));
  expect(screen.getAllByText(/Took 14 pictures/).length).toBeGreaterThan(0);
});

test("the moving examples wait until people see them, play once, and offer Replay", async () => {
  const live = render(<Live />);
  expect(screen.getByText("No agents yet")).toBeTruthy();
  seen();
  await act(() => vi.advanceTimersByTimeAsync(3000));
  expect(screen.getByRole("button", { name: "Replay" }).getAttribute("aria-disabled")).toBe("true");
  await act(() => vi.advanceTimersByTimeAsync(20_000));
  expect(screen.getByRole("button", { name: "Replay" }).getAttribute("aria-disabled")).not.toBe("true");
  live.unmount();

  render(<StatusBasic />);
  await act(() => vi.advanceTimersByTimeAsync(9000));
  expect(screen.queryByText("The fix is ready")).toBeNull();
  seen();
  for (let step = 0; step < 3; step++) await act(() => vi.advanceTimersByTimeAsync(2700));
  expect(screen.getAllByText("The fix is ready").length).toBeGreaterThan(0);
  fireEvent.click(screen.getByRole("button", { name: "Replay" }));
  expect(screen.getByText("Reading the failed test")).toBeTruthy();
});

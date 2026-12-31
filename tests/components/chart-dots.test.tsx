import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ChartReplay } from "@/components/presets/chart-replay";
import { FunnelChart } from "@/components/presets/funnel-chart";
import { SankeyChart } from "@/components/presets/sankey-chart";
import { ScatterChart } from "@/components/presets/scatter-chart";

let seen: (() => void)[] = [];
const comeIntoView = () => act(() => seen.forEach((tell) => tell()));
const animate = vi.fn(() => ({ cancel: () => {} }) as unknown as Animation);
const allowMovement = (isAllowed: boolean) => vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: !isAllowed, media: query, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as MediaQueryList);

beforeEach(() => {
  seen = [];
  animate.mockClear();
  vi.spyOn(Element.prototype, "animate").mockImplementation(animate);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private tell: (entries: { isIntersecting: boolean }[]) => void) {}
      observe() {
        seen.push(() => this.tell([{ isIntersecting: true }]));
      }
      disconnect() {}
    },
  );
  allowMovement(true);
});
afterEach(() => vi.restoreAllMocks());

const steps = [
  { label: "Visited", value: 100 },
  { label: "Paid", value: 40 },
];
const links = [
  { from: "Search", to: "Docs", value: 30 },
  { from: "Docs", to: "Signed up", value: 10 },
];

test.each([
  ["funnel", (run?: number) => <FunnelChart label="Orders" steps={steps} run={run} />],
  ["sankey", (run?: number) => <SankeyChart label="Visits" links={links} run={run} />],
])("the dots of a %s move once in view, and again for a new run", (_, chart) => {
  const { container, rerender } = render(chart());
  expect(container.querySelector("[data-chart-dots]")).toBeNull();
  rerender(chart(1));
  expect(animate).not.toHaveBeenCalled();
  comeIntoView();
  const first = animate.mock.calls.length;
  expect(first).toBeGreaterThan(0);
  rerender(chart(1));
  expect(animate).toHaveBeenCalledTimes(first);
  seen = [];
  rerender(chart(2));
  comeIntoView();
  expect(animate).toHaveBeenCalledTimes(first * 2);
});

test("nothing moves for people who want less movement", () => {
  allowMovement(false);
  render(<FunnelChart label="Orders" steps={steps} run={1} />);
  comeIntoView();
  expect(animate).not.toHaveBeenCalled();
});

test("a trail starts pale when it comes into view", () => {
  const data = [1, 2, 3].map((number) => ({ label: `Month ${number}`, x: number, y: number }));
  const pale = () => document.querySelectorAll("[data-slot=scatter-chart] .opacity-15").length;
  render(<ScatterChart label="Months" data={data} names={{ x: "Hours", y: "Rating" }} trail run={1} />);
  expect(pale()).toBe(0);
  comeIntoView();
  expect(pale()).toBe(2);
});

test("a chart replay plays by itself only when it should, and then offers Replay", () => {
  const moments = [{ name: "November 2026", short: "Nov" }, { name: "December 2026", short: "Dec" }];
  const usual = { title: "Features", unit: "teams", moments, series: [{ name: "Agents", values: [10, 30] }] };
  const { unmount } = render(<ChartReplay {...usual} />);
  comeIntoView();
  expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
  unmount();
  render(<ChartReplay {...usual} playInView />);
  comeIntoView();
  expect(screen.getByRole("button", { name: "Stop" })).toBeTruthy();
  fireEvent.change(screen.getByRole("slider"), { target: { value: "1" } });
  expect(screen.getByRole("button", { name: "Replay" })).toBeTruthy();
});

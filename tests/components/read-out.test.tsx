import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { ActivityHeatmap } from "@/components/presets/activity-heatmap";
import { AreaChart } from "@/components/presets/area-chart";
import { ContextMeter } from "@/components/presets/context-meter";
import { FunnelChart } from "@/components/presets/funnel-chart";
import { Progress } from "@/components/presets/progress";
import { SankeyChart } from "@/components/presets/sankey-chart";
import { Skeleton, SkeletonSwap } from "@/components/presets/skeleton";
import { Sparkline } from "@/components/presets/sparkline";
import { Spinner } from "@/components/presets/spinner";
import { StatusDot } from "@/components/presets/status-dot";
import AgentTimelineBasic from "@/registry/examples/agent-timeline/basic";

const read = () => screen.getByRole("slider").getAttribute("aria-valuetext") ?? "";
const press = (key: string) => fireEvent.keyDown(screen.getByRole("slider"), { key });

test("activity heatmap: the keys go one day and one week back", () => {
  render(<ActivityHeatmap label="Commits" to="2026-12-20" weeks={8} days={{ "2026-12-20": 4, "2026-12-19": 2 }} unit={{ one: "commit", other: "commits" }} />);
  fireEvent.focus(screen.getByRole("slider"));
  press("End");
  expect(read()).toMatch(/4 commits/);
  press("ArrowUp");
  expect(read()).toMatch(/2 commits/);
});

test("area chart: reads the first and the last moment", () => {
  render(<AreaChart label="Visits" series={["Web"]} data={[{ label: "Mon", values: [5] }, { label: "Tue", values: [9] }]} />);
  press("End");
  expect(read()).toMatch(/Tue.*9/);
  press("Home");
  expect(read()).toMatch(/Mon.*5/);
});

test("funnel chart: every step is read with its number", () => {
  render(<FunnelChart label="Shop" steps={[{ label: "Visits", value: 1000 }, { label: "Orders", value: 50 }]} />);
  press("End");
  expect(read()).toMatch(/Orders.*50/);
});

test("sankey chart: the keys go from place to place", () => {
  render(<SankeyChart label="Money" links={[{ from: "Sales", to: "Income", value: 40 }, { from: "Income", to: "Rent", value: 40 }]} />);
  press("Home");
  expect(read()).toContain("Sales");
  press("End");
  expect(read()).toContain("Rent");
});

test("agent timeline: shows the name of every agent", () => {
  const { container } = render(<AgentTimelineBasic />);
  expect(container.querySelectorAll("[data-slot=agent-timeline] button").length).toBeGreaterThan(1);
});

test("context meter: says how much is used", () => {
  const { container } = render(<ContextMeter limit={100} parts={[{ name: "Messages", value: 30 }, { name: "Files", value: 20 }]} />);
  expect(container.textContent).toMatch(/50/);
});

test("progress: says the amount, stays inside its ends, and says nothing when it is not known", () => {
  const { rerender } = render(<Progress label="Upload" value={40} />);
  const bar = () => screen.getByRole("progressbar", { name: "Upload" });
  expect(bar().getAttribute("aria-valuenow")).toBe("40");
  rerender(<Progress label="Upload" value={140} />);
  expect(Number(bar().getAttribute("aria-valuenow"))).toBeLessThanOrEqual(100);
  rerender(<Progress label="Upload" value={null} />);
  expect(bar().hasAttribute("aria-valuenow")).toBe(false);
});

test("skeleton: the part is busy until the content is there", () => {
  const { rerender, container } = render(<SkeletonSwap loading label="Loading orders" skeleton={<Skeleton className="h-4" />}>Orders</SkeletonSwap>);
  expect(container.querySelector("[aria-busy=true]")).toBeTruthy();
  rerender(<SkeletonSwap loading={false} label="Loading orders" skeleton={<Skeleton className="h-4" />}>Orders</SkeletonSwap>);
  expect(container.querySelector("[aria-busy=true]")).toBeNull();
  expect(screen.getByText("Orders")).toBeTruthy();
});

test("sparkline: one picture with a label, and hidden without one", () => {
  const { container, rerender } = render(<Sparkline label="Errors" values={[1, null, 3]} />);
  expect(screen.getByRole("img", { name: /Errors/ })).toBeTruthy();
  rerender(<Sparkline values={[]} />);
  expect(screen.queryByRole("img")).toBeNull();
  expect(container.innerHTML).not.toContain("NaN");
});

test("spinner: says what goes on", () => {
  const { rerender } = render(<Spinner status="working" labels={{ working: "Checking", error: "Not free" }} />);
  expect(screen.getByText("Checking")).toBeTruthy();
  rerender(<Spinner status="error" labels={{ working: "Checking", error: "Not free" }} />);
  expect(screen.getByText("Not free")).toBeTruthy();
});

test("status dot: the status is written, also when only the dot shows", () => {
  render(<StatusDot status="busy" hideLabel />);
  expect(screen.getByText(/busy/i)).toBeTruthy();
});

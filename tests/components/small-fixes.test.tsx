import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { Approval } from "@/components/presets/approval";
import { BarChart } from "@/components/presets/bar-chart";
import { Calendar } from "@/components/presets/calendar";
import { getTicks, smallestStep, writeTicks } from "@/components/presets/chart-math";
import { Checklist } from "@/components/presets/checklist";
import { MultiSelect } from "@/components/presets/multi-select";
import { Pagination } from "@/components/presets/pagination";
import { QuantityStepper } from "@/components/presets/quantity-stepper";
import { Rating } from "@/components/presets/rating";
import { Slider } from "@/components/presets/slider";
import { StatCard } from "@/components/presets/stat-card";
import { Stepper } from "@/components/presets/stepper";
import { htmlToMarkdown, markdownToHtml } from "@/components/presets/text-editor-markdown";

test("animated counter: a number that is not a number does not stop the page", () => {
  expect(() => render(<AnimatedCounter value={NaN} />)).not.toThrow();
});

test("approval: an answer from outside keeps the keyboard in the card", () => {
  const { rerender, container } = render(<Approval title="Send it" />);
  screen.getByRole("button", { name: /allow once/i }).focus();
  rerender(<Approval title="Send it" decision={{ answer: "once" }} />);
  expect(document.activeElement).toBe(container.querySelector("[data-slot=approval]"));
});

test("calendar: the last month there is shows every day once", () => {
  const { container } = render(<Calendar defaultValue="9999-12-15" />);
  const days = screen.getAllByRole("gridcell").map(({ textContent }) => textContent);
  expect(days.slice(days.indexOf("31") + 1)).toEqual(["1", "2", "3", "4", "5", "6", "7", "8"]);
});

test("bar chart: bars with only losses use the whole width", () => {
  const { container } = render(<BarChart label="Change" horizontal data={[{ label: "North", value: -10 }, { label: "South", value: -5 }]} />);
  // The biggest loss starts at the edge, and the smaller one at half of the way.
  const starts = [...container.querySelectorAll<HTMLElement>("[style*=margin-left]")].map(({ style }) => style.marginLeft);
  expect(starts).toEqual([expect.stringContaining("0%"), expect.stringContaining("50%")]);
});

test("charts: no number stands twice next to the scale", () => {
  const ticks = getTicks(0, 2, 4, smallestStep("en-US", { maximumFractionDigits: 0 }));
  expect(writeTicks(ticks, "en-US", { maximumFractionDigits: 0 })).toEqual(["0", "1", "2"]);
  const parts = getTicks(0, 0.03, 4, smallestStep("en-US", { style: "percent" }));
  const words = writeTicks(parts, "en-US", { style: "percent" });
  expect(new Set(words).size).toBe(words.length);
});

test("checklist: a step that was done somewhere else stays open when people read it", () => {
  vi.useFakeTimers();
  const steps = (...done: string[]) => ["One", "Two", "Three"].map((id) => ({ id, title: id, done: done.includes(id) }));
  const { rerender } = render(<Checklist title="Start" items={steps()} />);
  rerender(<Checklist title="Start" items={steps("Two")} />);
  act(() => void vi.advanceTimersByTime(2000));
  const step = screen.getByRole("button", { name: /Two/ });
  fireEvent.click(step);
  act(() => void vi.advanceTimersByTime(2000));
  expect(step.getAttribute("aria-expanded")).toBe("true");
  vi.useRealTimers();
});

test("multi-select: clearing leaves a chosen option that people cannot choose again", () => {
  const change = vi.fn();
  render(
    <MultiSelect
      aria-label="Teams"
      defaultValue={["a", "b"]}
      onValueChange={change}
      items={[{ value: "a", label: "Admins", disabled: true }, { value: "b", label: "Builders" }]}
    />,
  );
  expect(screen.queryByRole("button", { name: "Remove Admins" })).toBeNull();
  fireEvent.click(screen.getByRole("combobox", { name: "Teams" }));
  fireEvent.click(screen.getByRole("button", { name: /^Clear/ }));
  expect(change).toHaveBeenLastCalledWith(["a"]);
});

test("pagination: shows a page size that is not in the list", () => {
  render(<Pagination page={1} pageSize={15} total={100} onPageChange={() => {}} onPageSizeChange={() => {}} />);
  expect(screen.getByRole("combobox", { name: "Rows per page" }).textContent).toBe("15 rows");
});

test("quantity stepper: a count above the most goes down to the most", () => {
  const change = vi.fn();
  render(<QuantityStepper name="Socks" defaultValue={12} max={10} onValueChange={change} />);
  fireEvent.click(screen.getByRole("button", { name: /fewer|less|remove one/i }));
  expect(change).toHaveBeenLastCalledWith(10);
});

test("rating: the arrows go one star at a time and stop at the ends", () => {
  const change = vi.fn();
  const { container } = render(<Rating aria-label="Stars" onValueChange={change} />);
  const press = (key: string) => fireEvent.keyDown(container.querySelector("[role=radiogroup]")!, { key });
  press("ArrowRight");
  expect(change).toHaveBeenLastCalledWith(1);
  press("5");
  const times = change.mock.calls.length;
  press("ArrowRight");
  expect(change).toHaveBeenCalledTimes(times);
  press("ArrowLeft");
  expect(change).toHaveBeenLastCalledWith(4);
});

test("slider: many steps do not stop the dots halfway", () => {
  const { container } = render(<Slider aria-label="Size" min={0} max={1000} step={1} marks />);
  const dots = [...container.querySelectorAll<HTMLElement>("[style*='left'], [style*='inset-inline-start']")].map(({ style }) => parseFloat(style.left || style.insetInlineStart));
  expect(Math.max(...dots)).toBeGreaterThan(95);
});

test("stat card: a computed change is rounded", () => {
  render(<StatCard label="Sales" value="12" change={8.333333333} />);
  expect(screen.getByText(/8\.3%/)).toBeTruthy();
});

test("stepper: a step that is not found shows the first one", () => {
  render(<Stepper steps={[{ title: "Cart" }, { title: "Pay" }]} current={-1} />);
  expect(screen.getByText("Step 1 of 2")).toBeTruthy();
});

test("markdown: a list keeps its first number, and tasks stay tasks", () => {
  for (const text of ["3. Three\n4. Four", "- [ ] Buy milk\n- [x] Call Ann"]) {
    const box = document.createElement("div");
    box.innerHTML = markdownToHtml(text);
    expect(htmlToMarkdown(box).trim()).toBe(text);
  }
});

test("bar chart: a series that is left out is not in the table, and the legend can stand elsewhere", () => {
  const { container } = render(<BarChart label="Visits" series={["Search", "Ads"]} without={["Search"]} legend={false} stacked data={[{ label: "Mon", value: [4, 9] }]} />);
  expect([...container.querySelectorAll("thead th")].map((cell) => cell.textContent)).toEqual(["Name", "Ads", "Total"]);
  expect([...container.querySelectorAll("tbody td")].map((cell) => cell.textContent)).toEqual(["9", "9"]);
  expect(container.textContent).not.toContain("Search");
});

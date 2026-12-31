import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { type Metric, MetricExplorer, type MetricRow } from "@/components/presets/metric-explorer";

const metrics: Metric[] = [{ name: "Orders", of: ({ orders }) => orders, adds: true }];
const row = (group: string, orders: number): MetricRow => ({ date: "2026-12-20", group, values: { orders } });
const usual = { title: "Orders by hand", metrics, groupName: "shop" };
const orders = () => screen.getByRole("button", { name: /^Orders/ }).textContent;

test("adds up the rows it gets, and shows one group when people choose it", async () => {
  render(<MetricExplorer {...usual} rows={[row("Harbor", 12), row("Station", 30)]} />);
  expect(orders()).toContain("42");
  await userEvent.click(screen.getByRole("button", { name: /^Harbor/ }));
  expect(orders()).toContain("12");
});

test("new rows without the chosen group show all groups again", async () => {
  const { rerender } = render(<MetricExplorer {...usual} rows={[row("Harbor", 12), row("Station", 30)]} />);
  await userEvent.click(screen.getByRole("button", { name: /^Harbor/ }));
  rerender(<MetricExplorer {...usual} rows={[row("Station", 31), row("Online", 9)]} />);
  expect(orders()).toContain("40");
});

test("without rows it shows gray shapes, and an empty list says there is nothing", () => {
  const { rerender } = render(<MetricExplorer {...usual} />);
  expect(screen.getByText("Loading numbers")).toBeTruthy();
  rerender(<MetricExplorer {...usual} rows={[]} />);
  expect(screen.getByText("No numbers yet")).toBeTruthy();
});

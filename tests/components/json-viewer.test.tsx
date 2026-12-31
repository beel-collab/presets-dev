import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { JsonViewer } from "@/components/presets/json-viewer";
import { depthOfAll } from "@/components/presets/json-viewer-rows";

const lines = () => screen.getAllByRole("treeitem").length;

test("opens and closes all levels, also after a line was opened by hand", async () => {
  render(<JsonViewer label="Order" data={{ id: 1, customer: { address: { city: "Porto" } } }} />);
  expect(lines()).toBe(3);
  await userEvent.click(screen.getByRole("button", { name: "Open all" }));
  expect(lines()).toBe(4);
  await userEvent.click(screen.getByRole("treeitem", { name: /customer/ }));
  expect(lines()).toBe(2);
  await userEvent.click(screen.getByRole("button", { name: "Open all" }));
  expect(lines()).toBe(4);
  await userEvent.click(screen.getByRole("button", { name: "Close all" }));
  expect(lines()).toBe(2);
});

test("open all stops before there are too many lines", () => {
  const list = (item: unknown) => Array.from({ length: 50 }, () => item);
  expect(depthOfAll({ rows: list({ cells: list({ value: 1 }) }) }, { pages: {}, pageSize: 50 })).toBe(2);
  expect(depthOfAll([], { pages: {}, pageSize: 50 })).toBe(0);
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { PivotTable } from "@/components/presets/pivot-table";
import { type PivotRow, sumOf } from "@/components/presets/pivot-table-math";

const rows: PivotRow[] = [
  { Shop: "Harbor", Month: "May", Amount: 10 },
  { Shop: "Harbor", Month: "June", Amount: 5 },
  { Shop: "Station", Month: "May", Amount: 7 },
];
const usual = {
  title: "Sales",
  fields: [{ name: "Shop" }, { name: "Month" }, { name: "Amount", number: {} }],
  values: [{ name: "Amount", of: (list: PivotRow[]) => sumOf(list, "Amount") }],
  defaultLayout: { rows: ["Shop"], columns: ["Month"], values: ["Amount"] },
};

test("adds up the rows it gets, and says how people turned the table", async () => {
  const onLayoutChange = vi.fn();
  render(<PivotTable {...usual} rows={rows} onLayoutChange={onLayoutChange} />);
  expect(screen.getByRole("row", { name: /^Harbor/ }).textContent).toContain("15");
  await userEvent.click(screen.getByRole("button", { name: "Swap rows and columns" }));
  expect(onLayoutChange).toHaveBeenCalledExactlyOnceWith({ rows: ["Month"], columns: ["Shop"], values: ["Amount"] });
  expect(screen.getByRole("row", { name: /^May/ }).textContent).toContain("17");
});

test("without rows it shows gray shapes, and an empty list says there is nothing", () => {
  const { rerender } = render(<PivotTable {...usual} />);
  expect(screen.getByText("Loading rows")).toBeTruthy();
  rerender(<PivotTable {...usual} rows={[]} />);
  expect(screen.getByText("Nothing to count yet")).toBeTruthy();
});

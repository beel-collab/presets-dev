import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { DataGrid, type GridColumn } from "@/components/presets/data-grid";

const columns: GridColumn[] = [
  { id: "name", header: "Name" },
  { id: "price", header: "Price", type: "number" },
];
const rows = [4, 6, 20, 30].map((price, index) => ({ id: String(index), name: `Rope ${index}`, price }));
const prices = () => screen.getAllByRole("gridcell").filter((_, index) => index % 2).map((cell) => cell.textContent);
const chosen = () => screen.getAllByRole("gridcell").filter((cell) => cell.ariaSelected === "true").map((cell) => cell.textContent);
const button = (name: string) => screen.getByRole("button", { name });
const isOff = (name: string) => button(name).getAttribute("aria-disabled") === "true";

test("starts with the cells you say, and with the first one without that", () => {
  const { unmount } = render(<DataGrid label="Ropes" columns={columns} defaultRows={rows} defaultSelection={{ row: 0, column: 1, toRow: 1 }} />);
  expect(chosen()).toEqual(["4", "6"]);
  expect(screen.getByText("Sum 10")).toBeTruthy();
  unmount();
  render(<DataGrid label="Ropes" columns={columns} defaultRows={rows} />);
  expect(chosen()).toEqual(["Rope 0"]);
});

test("fills down to the end, and the buttons undo it and do it again", async () => {
  const onRowsChange = vi.fn();
  const { container } = render(<DataGrid label="Ropes" columns={columns} defaultRows={rows} defaultSelection={{ row: 0, column: 1, toRow: 1 }} onRowsChange={onRowsChange} />);
  expect([isOff("Undo"), isOff("Redo")]).toEqual([true, true]);
  fireEvent.doubleClick(container.querySelector(".cursor-crosshair")!);
  expect(prices()).toEqual(["4", "6", "8", "10"]);
  await userEvent.click(button("Undo"));
  expect(prices()).toEqual(["4", "6", "20", "30"]);
  expect(onRowsChange).toHaveBeenLastCalledWith(rows, [{ row: "2", column: "price", before: 8, after: 20 }, { row: "3", column: "price", before: 10, after: 30 }]);
  expect([isOff("Undo"), isOff("Redo")]).toEqual([true, false]);
  await userEvent.click(button("Redo"));
  expect(prices()).toEqual(["4", "6", "8", "10"]);
});

test("Ctrl D copies the first chosen row down, and one row gets the value above", async () => {
  render(<DataGrid label="Ropes" columns={columns} defaultRows={rows} />);
  await userEvent.click(screen.getByText("20"));
  await userEvent.keyboard("{Control>}d{/Control}");
  expect(prices()).toEqual(["4", "6", "6", "30"]);
  await userEvent.keyboard("{ArrowUp}{ArrowUp}{Shift>}{ArrowDown}{ArrowDown}{ArrowDown}{/Shift}{Control>}d{/Control}");
  expect(prices()).toEqual(["4", "4", "4", "4"]);
  await userEvent.keyboard("{Control>}zz{/Control}");
  expect(prices()).toEqual(["4", "6", "20", "30"]);
});

test("undo also takes back a value that is still being typed", async () => {
  render(<DataGrid label="Ropes" columns={columns} defaultRows={rows} />);
  await userEvent.click(screen.getByRole("gridcell", { name: "4" }));
  await userEvent.keyboard("7{Enter}");
  await userEvent.keyboard("9");
  await userEvent.click(button("Undo"));
  expect(prices()).toEqual(["7", "6", "20", "30"]);
  await userEvent.keyboard("abc");
  await userEvent.click(button("Undo"));
  expect(prices()).toEqual(["7", "6", "20", "30"]);
  expect(screen.queryByRole("textbox")).toBeNull();
});

import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { DataTable } from "@/components/presets/data-table";
import { type DataColumn, filterRows, sortRows } from "@/components/presets/data-table-rows";

type Person = { id: string; name: string; joined: string | Date | null };
const columns: DataColumn<Person>[] = [
  { id: "name", header: "Name" },
  { id: "joined", header: "Joined", type: "date" },
];
const rows: Person[] = [
  { id: "1", name: "Lena", joined: new Date("2026-12-03T10:00:00Z") },
  { id: "2", name: "Owen", joined: "2026-12-01" },
  { id: "3", name: "Paige", joined: "someday" },
  { id: "4", name: "Tom", joined: new Date("no date") },
  { id: "5", name: "Mia", joined: null },
];

test("dates can be text or a Date, and a bad one does not break the table", () => {
  // jsdom gives every element a height of 0, and the table only draws rows that are in view.
  Object.defineProperty(HTMLElement.prototype, "clientHeight", { configurable: true, value: 600 });
  Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, value: 900 });
  render(<DataTable label="People" columns={columns} rows={rows} />);
  expect(screen.getByText("Dec 3, 2026")).toBeTruthy();
  expect(screen.getByText("Dec 1, 2026")).toBeTruthy();
  expect(screen.getByText("someday")).toBeTruthy();
});

test("sorting and filters treat both kinds of dates the same", () => {
  const names = (list: Person[]) => list.map(({ name }) => name);
  expect(names(sortRows(rows.slice(0, 2), columns[1], false, "en-US"))).toEqual(["Owen", "Lena"]);
  expect(names(sortRows(rows, columns[1], true, "en-US")).slice(-2).sort()).toEqual(["Mia", "Tom"]);
  expect(names(filterRows(rows.slice(0, 2), columns, [{ field: "joined", operator: "from", value: "2026-12-02" }]))).toEqual(["Lena"]);
});

const crew: { id: string; name: string; team: string }[] = [
  { id: "1", name: "Lena Hoff", team: "a" },
  { id: "2", name: "Owen Adams", team: "b" },
  { id: "3", name: "Paige Nash", team: "b" },
];
const crewColumns: DataColumn<(typeof crew)[number]>[] = [
  { id: "name", header: "Name", search: ({ id }) => `badge-${id}` },
  { id: "team", header: "Team", type: "options", options: [{ value: "a", label: "Boats" }, { value: "b", label: "Crates" }] },
];
const names = () => within(screen.getByRole("table")).queryAllByRole("rowheader").map((cell) => cell.textContent);

test("search finds what people see and the extra words, and can be taken back", async () => {
  const onViewChange = vi.fn();
  render(<DataTable label="People" columns={crewColumns} rows={crew} search onViewChange={onViewChange} />);
  const field = screen.getByRole("searchbox", { name: "Search people" });
  await userEvent.type(field, "crates nash");
  expect(names()).toEqual(["Paige Nash"]);
  expect(onViewChange).toHaveBeenLastCalledWith({ query: "crates nash" });
  expect(screen.getByText("1 of 3")).toBeTruthy();
  await userEvent.clear(field);
  await userEvent.type(field, "badge-1");
  expect(names()).toEqual(["Lena Hoff"]);
  await userEvent.type(field, "zz");
  expect(names()).toEqual([]);
  await userEvent.click(screen.getByRole("button", { name: "Show all" }));
  expect(names()).toHaveLength(3);
});

test("with serverSide the rows stay as they come, and the search goes to the server", async () => {
  const onViewChange = vi.fn();
  render(<DataTable label="People" columns={crewColumns} rows={crew} search serverSide onViewChange={onViewChange} />);
  await userEvent.type(screen.getByRole("searchbox"), "o");
  expect(names()).toHaveLength(3);
  expect(onViewChange).toHaveBeenLastCalledWith({ query: "o" });
});

test("the filters are there before the first one", async () => {
  render(<DataTable label="People" columns={crewColumns} rows={crew} />);
  await userEvent.click(screen.getByRole("button", { name: "Filter" }));
  await userEvent.type(await screen.findByRole("combobox", { name: "Find a filter" }), "boats{Enter}");
  expect(names()).toEqual(["Lena Hoff"]);
});

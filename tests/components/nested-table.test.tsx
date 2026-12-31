import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { NestedTable } from "@/components/presets/nested-table";

const columns = [{ id: "name", header: "Name", cell: (row: { id: string }) => row.id }];
const rows = [{ id: "team", hasChildren: true }, { id: "other" }];
const wait = () => act(async () => {});

test("asks for the children of a row that is open from the start, once", async () => {
  const load = vi.fn(async () => [{ id: "ann" }]);
  render(<NestedTable label="People" columns={columns} rows={rows} getName={(row) => row.id} defaultExpanded={["team"]} loadChildren={load} />);
  await wait();
  expect(load).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("row", { name: /ann/ })).toBeTruthy();
});

test("closing and opening while it loads does not ask again", async () => {
  let answer: (rows: { id: string }[]) => void = () => {};
  const load = vi.fn(() => new Promise<{ id: string }[]>((done) => (answer = done)));
  render(<NestedTable label="People" columns={columns} rows={rows} getName={(row) => row.id} loadChildren={load} />);
  for (let press = 0; press < 3; press++) fireEvent.click(screen.getByRole("button", { name: /team/ }));
  expect(load).toHaveBeenCalledTimes(1);
  await act(async () => answer([{ id: "ann" }]));
  expect(screen.getByRole("row", { name: /ann/ })).toBeTruthy();
});

test("a row that did not load can be tried again", async () => {
  const load = vi.fn<() => Promise<{ id: string }[]>>().mockRejectedValueOnce(new Error("no")).mockResolvedValue([{ id: "ann" }]);
  render(<NestedTable label="People" columns={columns} rows={rows} getName={(row) => row.id} loadChildren={load} />);
  fireEvent.click(screen.getByRole("button", { name: /team/ }));
  await wait();
  fireEvent.click(screen.getByRole("button", { name: /again/i }));
  await wait();
  expect(load).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("row", { name: /ann/ })).toBeTruthy();
});

test("what people choose while it loads stays chosen", async () => {
  let answer: (rows: { id: string }[]) => void = () => {};
  const load = () => new Promise<{ id: string }[]>((done) => (answer = done));
  function Page() {
    const [selected, setSelected] = useState(["team"]);
    return (
      <>
        <p data-testid="chosen">{selected.toSorted().join()}</p>
        <NestedTable label="People" columns={columns} rows={rows} getName={(row) => row.id} selectable selected={selected} onSelectedChange={setSelected} loadChildren={load} />
      </>
    );
  }
  render(<Page />);
  fireEvent.click(screen.getByRole("button", { name: /team/ }));
  fireEvent.click(screen.getByRole("checkbox", { name: /other/ }));
  await act(async () => answer([{ id: "ann" }, { id: "ben" }]));
  expect(screen.getByTestId("chosen").textContent).toBe("ann,ben,other");
});

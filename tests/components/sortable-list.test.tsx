import { act, fireEvent, render, screen } from "@testing-library/react";
import { useEffect, useState } from "react";
import { expect, test } from "vitest";
import { SortableList } from "@/components/presets/sortable-list";

const item = (id: string) => ({ id, name: id.toUpperCase() });
type Items = { id: string; name: string }[];
let setItems: (items: Items) => void;
function Page() {
  const [items, set] = useState(["a", "b", "c"].map(item));
  useEffect(() => {
    setItems = set;
  }, []);
  return <SortableList label="Tasks" items={items} onItemsChange={set}>{({ name }) => name}</SortableList>;
}
const order = () => screen.getAllByRole("listitem").map(({ dataset }) => dataset.id);
const press = (name: string, key: string) => fireEvent.keyDown(screen.getByRole("button", { name: `Move ${name}` }), { key });

test("the keys move a row, and Escape puts it back", () => {
  render(<Page />);
  press("A", " ");
  press("A", "ArrowDown");
  press("A", " ");
  expect(order()).toEqual(["b", "a", "c"]);
  press("A", " ");
  press("A", "End");
  press("A", "Escape");
  expect(order()).toEqual(["b", "a", "c"]);
});

test("a row that arrives while another one moves is kept, and the right row moves", () => {
  render(<Page />);
  press("B", " ");
  act(() => setItems(["new", "a", "b", "c"].map(item)));
  press("B", "ArrowDown");
  press("B", " ");
  expect(order()).toEqual(["new", "a", "c", "b"]);
});

test("a move ends when its row is deleted by somebody else", () => {
  render(<Page />);
  press("B", " ");
  act(() => setItems(["a", "c"].map(item)));
  press("A", "ArrowDown");
  expect(order()).toEqual(["a", "c"]);
  press("A", " ");
  press("A", "ArrowDown");
  press("A", " ");
  expect(order()).toEqual(["c", "a"]);
});

test("dragging goes on when the list changes", () => {
  render(<Page />);
  fireEvent.pointerDown(screen.getByRole("button", { name: "Move C" }), { button: 0, clientY: 10 });
  act(() => setItems(["a", "c"].map(item)));
  fireEvent.pointerUp(screen.getByRole("button", { name: "Move C" }));
  expect(order()).toEqual(["a", "c"]);
  expect(screen.getByRole("button", { name: "Move C" }).getAttribute("aria-pressed")).toBe("false");
});

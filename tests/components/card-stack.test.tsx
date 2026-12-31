import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { CardStack } from "@/components/presets/card-stack";
import Basic from "@/registry/examples/card-stack/basic";
import Tasks from "@/registry/examples/card-stack/tasks";

const items = ["One", "Two", "Three"];
const own = { items, label: "Numbers", getKey: (item: string) => item, getName: (item: string) => item };
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

test("buttons and keys decide, and undo brings the last one back", () => {
  const onDecide = vi.fn();
  const onUndo = vi.fn();
  render(<CardStack {...own} onDecide={onDecide} onUndo={onUndo}>{(item) => <p>{item}</p>}</CardStack>);
  const pile = screen.getByRole("group", { name: "One, 3 left" });
  fireEvent.keyDown(pile, { key: "ArrowRight" });
  expect(onDecide).toHaveBeenLastCalledWith("One", "keep");
  expect(screen.getByRole("status").textContent).toBe("Keep: One. Next: Two, 2 left");
  press("Skip");
  expect(onDecide).toHaveBeenLastCalledWith("Two", "skip");
  fireEvent.keyDown(pile, { key: "Backspace" });
  expect(onUndo).toHaveBeenLastCalledWith("Two", "skip");
  expect(pile.getAttribute("aria-label")).toBe("Two, 2 left");
});

test("a drag decides when it goes far enough, and not before", async () => {
  const onDecide = vi.fn();
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300);
  render(<CardStack {...own} onDecide={onDecide}>{(item) => <p>{item}</p>}</CardStack>);
  const drag = async (name: string, to: number) => {
    const card = screen.getByText(name);
    fireEvent.pointerDown(card, { clientX: 0, button: 0, isPrimary: true });
    fireEvent.pointerMove(card, { clientX: to / 2 });
    fireEvent.pointerMove(card, { clientX: to });
    // It rested before the finger let go, so only the distance counts.
    await new Promise((resolve) => setTimeout(resolve, 100));
    fireEvent.pointerUp(card, { clientX: to });
  };
  await drag("One", 40);
  expect(onDecide).not.toHaveBeenCalled();
  await drag("One", -140);
  expect(onDecide).toHaveBeenLastCalledWith("One", "skip");
  vi.restoreAllMocks();
});

test("at the end it hands over what was kept", () => {
  render(<CardStack {...own} end={(kept) => <p>Kept {kept.join(" and ")}</p>}>{(item) => <p>{item}</p>}</CardStack>);
  press("Keep");
  press("Skip");
  press("Keep");
  expect(screen.getByText("Kept One and Three")).toBeTruthy();
  press("Undo");
  expect(screen.queryByText("Kept One and Three")).toBeNull();
});

test("the examples render", () => {
  render(<><Basic /><Tasks /></>);
  expect(screen.getAllByRole("button", { name: "Undo" })).toHaveLength(2);
});

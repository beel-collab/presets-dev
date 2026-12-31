import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { LiveCursors, LiveCursorsArea, LiveCursorsBar } from "@/components/presets/live-cursors";
import { pointToPixels } from "@/components/presets/live-cursors-place";
import Basic from "@/registry/examples/live-cursors/basic";
import Own from "@/registry/examples/live-cursors/own";

const people = [
  { id: "a", name: "Paige Nash", point: { on: "one", x: 0.5, y: 0.5 } },
  { id: "b", name: "Planner", agent: true },
];
const page = (props = {}, list = people) => (
  <LiveCursors people={list}>
    <LiveCursorsBar />
    <LiveCursorsArea data-testid="area" {...props}>
      <p data-live="one">Some words</p>
    </LiveCursorsArea>
  </LiveCursors>
);

test("follows someone until people move by themselves", async () => {
  render(page());
  await userEvent.click(screen.getByRole("button", { name: "Follow Paige Nash" }));
  expect(screen.getByText("Following Paige Nash")).toBeTruthy();
  fireEvent.wheel(screen.getByTestId("area"));
  expect(screen.queryByText("Following Paige Nash")).toBeNull();
});

test("stops when the person leaves, and hides all pointers", async () => {
  const { rerender } = render(page());
  await userEvent.click(screen.getByRole("button", { name: "Follow Planner, an agent" }));
  rerender(page({}, [people[0]]));
  expect(screen.queryByText(/^Following/)).toBeNull();
  const hide = screen.getByRole("button", { name: "Hide pointers" });
  await userEvent.click(hide);
  expect(hide.getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByTestId("area").lastElementChild!.className).toContain("opacity-0");
});

test("tells a point as a share of the element under it", () => {
  const onPointChange = vi.fn();
  render(page({ onPointChange }));
  const words = screen.getByText("Some words");
  words.getBoundingClientRect = () => new DOMRect(100, 40, 200, 20);
  fireEvent.pointerMove(words, { clientX: 150, clientY: 50 });
  expect(onPointChange).toHaveBeenLastCalledWith({ on: "one", x: 0.25, y: 0.5 });
  expect(pointToPixels(screen.getByTestId("area"), { on: "one", x: 0.25, y: 0.5 })).toEqual({ x: 150, y: 50 });
  expect(pointToPixels(screen.getByTestId("area"), { on: "gone", x: 0, y: 0 })).toBeUndefined();
  fireEvent.pointerLeave(screen.getByTestId("area"));
  expect(onPointChange).toHaveBeenLastCalledWith(null);
});

test("the examples open", () => {
  render(<><Basic /><Own /></>);
  expect(screen.getByText("The API was slow on Tuesday")).toBeTruthy();
});

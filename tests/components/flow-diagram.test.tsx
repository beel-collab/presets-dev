import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { FlowDiagram } from "@/components/presets/flow-diagram";
import { getLayers, layoutFlow } from "@/components/presets/flow-diagram-layout";
import Basic from "@/registry/examples/flow-diagram/basic";
import Choose from "@/registry/examples/flow-diagram/choose";

const link = (from: string, to: string) => ({ from, to });
const sizes = { along: 100, across: 50, gapAlong: 40, gapAcross: 10 };

test("a box comes after all that send to it, and a way back does not push it further", () => {
  const { layer, forward } = getLayers(["a", "b", "c"], [link("a", "b"), link("b", "c"), link("a", "c"), link("c", "a"), link("a", "gone")]);
  expect([...layer.values()]).toEqual([0, 1, 2]);
  expect(forward).toHaveLength(3);
});

test("boxes do not touch, and a long line goes past the box between", () => {
  const { boxes, routes } = layoutFlow(["a", "b", "c", "d"], [link("a", "b"), link("a", "d"), link("b", "c"), link("a", "c"), link("c", "a")], sizes);
  const [b, d] = [boxes.get("b")!, boxes.get("d")!];
  expect(b.along).toBe(d.along);
  expect(Math.abs(b.across - d.across)).toBeGreaterThanOrEqual(60);
  const beside = routes[3]!.points[1][1];
  for (const box of [b, d]) expect(beside < box.across || beside > box.across + 50).toBe(true);
  expect(routes.map((route) => route?.isBack)).toEqual([false, false, false, false, true]);
});

test("pointing at a box shows only its way", () => {
  const { container } = render(<FlowDiagram label="Flow" nodes={["a", "b", "c"].map((id) => ({ id, label: id }))} links={[link("a", "b"), link("a", "c")]} />);
  fireEvent.pointerEnter(screen.getAllByText("b").find((element) => element.closest("li"))!.closest("li")!.firstElementChild!, { pointerType: "mouse" });
  expect(container.querySelector('[data-link="a c"]')?.getAttribute("class")).toContain("opacity-25");
  expect(container.querySelector('[data-link="a b"]')?.getAttribute("class")).not.toContain("opacity-25");
});

test("boxes can be buttons, and the table says what happens on each line", async () => {
  const onSelect = vi.fn();
  render(<FlowDiagram label="Flow" nodes={[{ id: "a", label: "Shop" }, { id: "b", label: "Books", failed: true }]} links={[{ ...link("a", "b"), state: "failed", label: "0/min" }]} onSelect={onSelect} selected="a" />);
  expect(screen.getByRole("button", { name: "Shop" }).getAttribute("aria-pressed")).toBe("true");
  await userEvent.click(screen.getByRole("button", { name: /Books\s*Failed/ }));
  expect(onSelect).toHaveBeenCalledExactlyOnceWith("b");
  expect(screen.getByRole("row", { name: "Shop Books Stopped, 0/min" })).toBeTruthy();
});

test("works with nothing, and with its examples", () => {
  render(<FlowDiagram label="Empty" nodes={[]} links={[]} />);
  expect(screen.getByText("Nothing here yet")).toBeTruthy();
  render(<Basic />);
  render(<Choose />);
  expect(screen.getByRole("button", { name: /^Summary/ }).getAttribute("aria-pressed")).toBe("true");
});

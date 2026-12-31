import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { TraceViewer, type TraceSpan } from "@/components/presets/trace-viewer";
import { buildTrace, findBroken, findSlowest, getTicks, writeTime } from "@/components/presets/trace-viewer-tree";
import Basic from "@/registry/examples/trace-viewer/basic";
import Slow from "@/registry/examples/trace-viewer/slow";
import { spans } from "@/registry/examples/trace-viewer/sample";

const chosen = () => screen.getByRole("treeitem", { selected: true }).dataset.span;

test("the examples open", () => {
  render(<Basic />);
  render(<Slow />);
  expect(screen.getAllByRole("tree").length).toBe(2);
});

test("finds the first step that broke inside, and the one that worked the longest itself", () => {
  const { rows, total } = buildTrace(spans);
  expect(total).toBe(3420);
  expect(findBroken(rows)?.span.id).toBe("10");
  expect(findSlowest(rows)?.span.id).toBe("6");
});

test("own time leaves out steps inside, also when they overlap or stick out", () => {
  const list: TraceSpan[] = [
    { id: "a", name: "a", service: "s", start: 0, duration: 100 },
    { id: "b", parent: "a", name: "b", service: "s", start: 10, duration: 40 },
    { id: "c", parent: "a", name: "c", service: "s", start: 30, duration: 40 },
    { id: "d", parent: "a", name: "d", service: "s", start: 90, duration: 40 },
    { id: "lost", parent: "gone", name: "lost", service: "s", start: 5, duration: 1 },
  ];
  const { rows } = buildTrace(list);
  expect(rows.map(({ span }) => span.id)).toEqual(["a", "lost"]);
  expect(rows[0].working).toEqual([[0, 10], [70, 90]]);
  expect(rows[0].own).toBe(30);
});

test("the keys move through the tree, and open and close steps", async () => {
  render(<TraceViewer name="Request" spans={spans} />);
  expect(chosen()).toBe("10");
  await userEvent.tab();
  await userEvent.tab();
  await userEvent.tab();
  await userEvent.keyboard("{ArrowLeft}");
  expect(chosen()).toBe("9");
  await userEvent.keyboard("{ArrowLeft}");
  expect(screen.queryByRole("treeitem", { name: /first try/ })).toBeNull();
  await userEvent.keyboard("{Home}{ArrowRight}");
  expect(chosen()).toBe("2");
  // A press on what broke opens the steps around it again.
  await userEvent.click(screen.getByRole("button", { name: /This broke/ }));
  expect(chosen()).toBe("10");
});

test("nothing recorded, still loading, and one step of no time", () => {
  const { rerender, container } = render(<TraceViewer name="Request" spans={[]} />);
  expect(screen.getByText("No steps in this request")).toBeTruthy();
  rerender(<TraceViewer name="Request" />);
  expect(screen.getByText("Loading the steps")).toBeTruthy();
  rerender(<TraceViewer name="Request" spans={[{ id: "a", name: "a", service: "s", start: 0, duration: 0 }]} />);
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
});

test("the scale and the times are round", () => {
  expect(getTicks(0, 3420)).toEqual([0, 1000, 2000, 3000]);
  expect(getTicks(2602, 3406)).toEqual([2800, 3000, 3200, 3400]);
  expect([3.25, 340, 999.6, 1286, 59_960, 96_400].map((value) => writeTime(value, "en-US"))).toEqual(["3.3ms", "340ms", "1s", "1.29s", "1m", "1m 36s"]);
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { CommitGraph } from "@/components/presets/commit-graph";
import { getLanes } from "@/components/presets/commit-graph-lanes";
import Basic from "@/registry/examples/commit-graph/basic";

const commit = (id: string, ...parents: string[]) => ({ id, title: `Change ${id}`, parents });

test("a branch gets a lane of its own, and gives it back", () => {
  // f is a new branch on top of main, m merges b.
  const { places, ways, count } = getLanes([commit("f", "a"), commit("m", "a", "b"), commit("b", "base"), commit("a", "base"), commit("base", "old")], "m");
  expect(places.map(({ lane }) => lane)).toEqual([1, 0, 2, 0, 0]);
  expect(count).toBe(3);
  // The line of the merge runs in the lane of b, and b goes back to the first lane.
  expect(ways.find(({ from, to }) => from === 1 && to === 2)).toMatchObject({ start: 0, lane: 2, end: 2 });
  expect(ways.find(({ from }) => from === 2)).toMatchObject({ lane: 2, end: 0, line: places[2].line });
  // The parent that is not in the list is past the last row.
  expect(ways.at(-1)).toMatchObject({ from: 4, to: 5 });
  // A lane that is free again is used again.
  expect(getLanes([commit("x", "y"), commit("z"), commit("w", "y"), commit("y")]).places.map(({ lane }) => lane)).toEqual([0, 1, 1, 0]);
});

test("the arrows go through the list, and a merge says what it brings in", async () => {
  const onSelect = vi.fn();
  render(<CommitGraph label="Changes" commits={[commit("m", "a", "b"), commit("b", "a"), commit("a")]} onSelect={onSelect} />);
  await userEvent.tab();
  await userEvent.keyboard("{ArrowDown}{Enter}");
  expect(onSelect).toHaveBeenCalledExactlyOnceWith("b");
  expect(screen.getAllByRole("listitem")[0].textContent).toContain("Merge, brings in Change b");
});

test("works with nothing, and with its example", () => {
  render(<CommitGraph label="Empty" commits={[]} />);
  expect(screen.getByText("No changes yet")).toBeTruthy();
  render(<Basic />);
  expect(screen.getByRole("button", { name: "Say how often a tool was tried" }).getAttribute("aria-pressed")).toBe("true");
});

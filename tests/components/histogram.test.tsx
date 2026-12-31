import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Histogram } from "@/components/presets/histogram";
import Basic from "@/registry/examples/histogram/basic";
import Counted from "@/registry/examples/histogram/counted";
import LongTail from "@/registry/examples/histogram/long-tail";

const names = { value: "Points", count: "people" };
const read = () => screen.getAllByRole("row").slice(1).map((row) => row.textContent);

test("the examples render", () => {
  render(<><Basic /><LongTail /><Counted /></>);
  expect(screen.getAllByRole("slider")).toHaveLength(3);
});

test("a number on an edge belongs to the higher range, and every number is counted once", () => {
  render(<Histogram label="Score" data={[1, 9, 10, 19, 20]} names={names} step={10} />);
  expect(read()).toEqual(["0 to 9240%", "10 to 19240%", "20 to 29120%"]);
});

test("upTo puts the far ones in one last range", () => {
  render(<Histogram label="Score" data={[5, 15, 25, 900, 1200]} names={names} step={10} upTo={30} />);
  expect(read()).toEqual(["0 to 9120%", "10 to 19120%", "20 to 29120%", "30 or more240%"]);
});

test("says where the marked value stands and starts the keyboard there", () => {
  render(<Histogram label="Score" data={[5, 15, 25, 35]} names={names} step={10} mark={{ value: 25, label: "You" }} />);
  expect(screen.getByText("You 25, higher than 50%. Middle 20")).toBeTruthy();
  const chart = screen.getByRole("slider");
  expect(chart.getAttribute("aria-valuetext")).toBe("20 to 29: 1 people, 25%");
  fireEvent.keyDown(chart, { key: "ArrowLeft" });
  expect(chart.getAttribute("aria-valuetext")).toContain("10 to 19");
});

test("finds the middle of ranges that were counted before", () => {
  render(<Histogram label="Age" data={[{ from: 0, to: 10, count: 1 }, { from: 10, to: 20, count: 2 }, { from: 20, to: 30, count: 1 }]} names={names} />);
  expect(screen.getByText("Middle 15")).toBeTruthy();
});

test("one number, and none", () => {
  const { rerender } = render(<Histogram label="Score" data={[7]} names={names} />);
  expect(screen.getByRole("slider")).toBeTruthy();
  rerender(<Histogram label="Score" data={[]} names={names} />);
  expect(screen.getByText("No numbers yet")).toBeTruthy();
});

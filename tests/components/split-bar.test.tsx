import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { SplitBar } from "@/components/presets/split-bar";
import Basic from "@/registry/examples/split-bar/basic";
import Change from "@/registry/examples/split-bar/change";
import Small from "@/registry/examples/split-bar/small";

const data = [
  { label: "Large", value: 900 },
  { label: "Middle", value: 98 },
  { label: "Tiny", value: 2 },
];
const row = (name: string) => screen.getByText(name, { selector: "p > span" }).parentElement!;

test("the bar has names where they fit, and the list has all of them", () => {
  render(<SplitBar label="Costs" data={data} />);
  expect(screen.getByRole("slider").textContent).toBe("Large90%10%");
  expect(row("Tiny").textContent).toBe("Tiny2<1%");
});

test("a part and its row stand out together, by keyboard and by pointer", () => {
  render(<SplitBar label="Costs" data={data} />);
  const bar = screen.getByRole("slider");
  fireEvent.keyDown(bar, { key: "End" });
  expect(bar.getAttribute("aria-valuetext")).toBe("Tiny: 2, <1%");
  expect(row("Large").className).toContain("opacity-40");
  expect(row("Tiny").className).not.toContain("opacity-40");
  fireEvent.pointerEnter(row("Middle"));
  expect(bar.querySelector("[data-part='1']")!.className).not.toContain("opacity-40");
  expect(bar.querySelector("[data-part='2']")!.className).toContain("opacity-40");
});

test("the smallest parts are added up", () => {
  render(<SplitBar label="Costs" data={data} most={2} names={{ other: "Rest", total: "All" }} />);
  expect(row("Rest").textContent).toBe("Rest10010%");
});

test("the examples and an empty one", () => {
  render(<><Basic /><Change /><Small /><SplitBar label="Costs" data={[{ label: "None", value: 0 }]} /></>);
  expect(screen.getAllByRole("slider")).toHaveLength(3);
  expect(screen.getByText("No numbers yet")).toBeTruthy();
});

import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { HistogramSlider } from "@/components/presets/histogram-slider";
import Basic from "@/registry/examples/histogram-slider/basic";
import Counted from "@/registry/examples/histogram-slider/counted";

test("the examples render", () => {
  for (const Example of [Basic, Counted]) render(<Example />).unmount();
});

test("it counts what is inside the range, and both ends belong to it", () => {
  const { container } = render(<HistogramSlider label="Price" data={[5, 10, 20, 30, 45, 90]} min={0} max={50} defaultValue={[10, 30]} />);
  // 90 is above the scale.
  expect(container.textContent).toContain("3 of 5 results");
  expect(container.textContent).toContain("10 – 30");
});

test("with an open end, the highest value has no limit", () => {
  const { container, rerender } = render(<HistogramSlider openEnd label="Price" data={[5, 45, 90]} min={0} max={50} value={[10, 50]} />);
  expect(container.textContent).toContain("10 – 50+");
  expect(container.textContent).toContain("2 of 3 results");
  rerender(<HistogramSlider openEnd label="Price" data={[5, 45, 90]} min={0} max={50} value={[10, 48]} />);
  expect(container.textContent).toContain("1 of 3 results");
});

test("bars from a server are added up", () => {
  const data = [0, 10, 20, 30].map((from, index) => ({ from, count: index + 1 }));
  const { container } = render(<HistogramSlider label="Size" data={data} min={0} max={40} step={10} defaultValue={[10, 30]} names={{ one: "home", other: "homes" }} />);
  expect(container.textContent).toContain("5 of 10 homes");
});

test("a key moves a handle, and each handle has a name", () => {
  const onValueChange = vi.fn();
  render(<HistogramSlider label="Price" data={[5]} min={0} max={50} step={5} defaultValue={[10, 30]} onValueChange={onValueChange} />);
  fireEvent.keyDown(screen.getByRole("slider", { name: "Price, highest" }), { key: "ArrowRight" });
  expect(onValueChange.mock.calls).toEqual([[[10, 35]]]);
});

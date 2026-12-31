import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { LensSlider } from "@/components/presets/lens-slider";
import Basic from "@/registry/examples/lens-slider/basic";
import Temperature from "@/registry/examples/lens-slider/temperature";

test("the examples render", () => {
  for (const Example of [Basic, Temperature]) render(<Example />).unmount();
});

test("a key moves one end, and a known point is read by its name", () => {
  const onValueChange = vi.fn();
  render(<LensSlider label="Rate" defaultValue={[20, 60]} points={[{ value: 61, label: "Usual" }]} onValueChange={onValueChange} />);
  const highest = screen.getByRole("slider", { name: "Rate, highest" });
  fireEvent.keyDown(highest, { key: "ArrowRight" });
  expect(onValueChange.mock.calls).toEqual([[[20, 61]]]);
  expect(highest.getAttribute("aria-valuetext")).toBe("61, Usual");
});

test("values that would touch become one", () => {
  const { rerender } = render(<LensSlider label="Rate" value={[20, 60]} />);
  expect(screen.queryByText("20")).toBeTruthy();
  rerender(<LensSlider label="Rate" value={[20, 23]} />);
  expect(screen.queryByText("20 – 23")).toBeTruthy();
  rerender(<LensSlider label="Rate" value={[20, 20]} />);
  expect(screen.queryByText("20")).toBeTruthy();
});

import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Orbit } from "@/components/presets/orbit";
import Basic from "@/registry/examples/orbit/basic";
import Team from "@/registry/examples/orbit/team";

const items = (count: number) => Array.from({ length: count }, (_, index) => ({ value: `${index}`, label: `App ${index}`, icon: "x" }));
const turns = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>("[data-slot=orbit-ring].contents")].map((ring) => parseFloat(ring.style.getPropertyValue("--orbit-turn")));

test("the chosen item comes to the top, the short way round", () => {
  const onValueChange = vi.fn();
  const { container } = render(<Orbit aria-label="Apps" center="A" items={items(4)} defaultValue="0" onValueChange={onValueChange} />);
  expect(turns(container)).toEqual([0]);
  fireEvent.click(screen.getByRole("radio", { name: "App 3" }));
  expect(onValueChange).toHaveBeenCalledWith("3");
  expect(turns(container)).toEqual([90]);
  fireEvent.click(screen.getByRole("radio", { name: "App 0" }));
  expect(turns(container)).toEqual([0]);
});

test("many items spread over rings, one item works too, and a mark is in the name", () => {
  const { container, rerender } = render(<Orbit aria-label="Apps" center="A" items={items(30)} />);
  expect(turns(container)).toHaveLength(3);
  expect(screen.getAllByRole("radio")).toHaveLength(30);
  rerender(<Orbit aria-label="Apps" center="A" items={[{ ...items(1)[0], mark: "Connected" }]} />);
  expect(screen.getByRole("radio", { name: "App 0, Connected" })).toBeTruthy();
  rerender(<Orbit aria-label="Apps" center="A" items={[]} />);
  expect(screen.queryAllByRole("radio")).toHaveLength(0);
});

test("a faded item can still be chosen", () => {
  const onValueChange = vi.fn();
  render(<Orbit aria-label="Apps" center="A" items={items(3).map((item, index) => ({ ...item, faded: index === 2 }))} defaultValue="0" onValueChange={onValueChange} />);
  fireEvent.click(screen.getByRole("radio", { name: "App 2" }));
  expect(onValueChange).toHaveBeenCalledWith("2");
});

test("the examples follow the choice", () => {
  render(<><Basic /><Team /></>);
  fireEvent.click(screen.getByRole("radio", { name: "Sam Ortiz" }));
  expect(screen.getByText("Answers questions about tax")).toBeTruthy();
});

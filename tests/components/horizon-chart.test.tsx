import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { getDistances, HorizonChart } from "@/components/presets/horizon-chart";
import Basic from "@/registry/examples/horizon-chart/basic";

const times = ["Mon", "Tue", "Wed"];
const data = [
  { label: "Harbor", values: [100, 150, 50], normal: 100 },
  { label: "Mill", values: [10, null, 20], normal: [10, 10, 40] },
];

test("the distance from normal, in percent or as an amount", () => {
  expect(getDistances(data[0], "percent")).toEqual([0, 0.5, -0.5]);
  expect(getDistances(data[1], "amount")).toEqual([0, null, -20]);
  // Without a normal, it is the median.
  expect(getDistances({ label: "", values: [1, 9, 3] }, "amount")).toEqual([-2, 6, 0]);
  expect(getDistances({ label: "", values: [1], normal: 0 }, "percent")).toEqual([null]);
});

test("the arrows change the row and the time, and stop at the edges", () => {
  render(<HorizonChart label="Power" times={times} data={data} />);
  const chart = screen.getByRole("slider", { name: "Power" });
  const says = () => chart.getAttribute("aria-valuetext");
  const press = (key: string) => fireEvent.keyDown(chart, { key });
  expect(says()).toBe("Harbor, Wed: 50, -50%");
  press("ArrowDown");
  expect(says()).toBe("Mill, Wed: 20, -50%");
  press("ArrowDown");
  press("ArrowRight");
  expect(says()).toBe("Mill, Wed: 20, -50%");
  press("ArrowLeft");
  expect(says()).toBe("Mill, Tue: No number");
  press("Home");
  expect(says()).toBe("Mill, Mon: 10, 0%");
});

test("works with nothing and with its example", () => {
  render(<HorizonChart label="A" times={[]} data={[]} />);
  expect(screen.getByText("No numbers yet")).toBeTruthy();
  render(<Basic />);
});

import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { LiveChart } from "@/components/presets/live-chart";
import Basic from "@/registry/examples/live-chart/basic";
import Connection from "@/registry/examples/live-chart/connection";

const make = (count: number, value = 100) => Array.from({ length: count }, (_, index) => ({ time: index * 1000, value: value + index }));
const limit = { value: 200, label: "Limit" };

test("the examples render", () => {
  render(<><Basic /><Connection /></>);
  expect(screen.getAllByRole("slider")).toHaveLength(2);
});

test("says when the limit is passed and when the connection is lost", () => {
  const { rerender } = render(<LiveChart label="Time" points={make(10)} limit={limit} />);
  expect(screen.getByRole("status").textContent).toBe("");
  rerender(<LiveChart label="Time" points={make(10, 300)} limit={limit} />);
  expect(screen.getByRole("status").textContent).toBe("Over the limit");
  rerender(<LiveChart label="Time" points={make(10)} connected={false} />);
  expect(screen.getByRole("status").textContent).toContain("Connection lost");
});

test("paused, it keeps what it had while new values arrive", () => {
  const { container, rerender } = render(<LiveChart label="Time" points={make(10)} />);
  const large = () => container.querySelector("p")!.textContent;
  fireEvent.click(screen.getByRole("button", { name: "Pause" }));
  rerender(<LiveChart label="Time" points={make(20)} />);
  expect(large()).toBe("109");
  fireEvent.click(screen.getByRole("button", { name: "Resume" }));
  expect(large()).toBe("119");
});

test("draws no line over a time without values", () => {
  const points = make(30).filter(({ time }) => time < 10_000 || time > 18_000);
  const { container } = render(<LiveChart label="Time" points={points} seconds={30} />);
  expect(container.querySelectorAll("polyline")).toHaveLength(2);
  expect(screen.getByText("No data")).toBeTruthy();
});

test("the arrow keys read one value at a time", () => {
  render(<LiveChart label="Time" points={make(10)} />);
  const chart = screen.getByRole("slider");
  fireEvent.keyDown(chart, { key: "ArrowLeft" });
  expect(chart.getAttribute("aria-valuetext")).toBe("1 sec ago: 108");
});

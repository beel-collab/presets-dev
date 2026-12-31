import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { DotLoader } from "@/components/presets/dot-loader";
import Basic from "@/registry/examples/dot-loader/basic";
import Files from "@/registry/examples/dot-loader/files";
import Patterns from "@/registry/examples/dot-loader/patterns";

const lit = () => [...document.querySelectorAll<SVGElement>("[data-still] circle")].filter(({ style }) => Number(style.opacity) > 0.99).length;

test("a value fills the dots and is a progress bar", () => {
  const { rerender } = render(<DotLoader value={40} labels={{ working: "Uploading" }} />);
  expect(screen.getByRole("progressbar", { name: "Uploading" }).getAttribute("aria-valuenow")).toBe("40");
  expect(lit()).toBe(10);
  rerender(<DotLoader value={140} />);
  expect(lit()).toBe(25);
});

test("the end shows a sign and says it, whatever the value is", () => {
  const { rerender } = render(<DotLoader value={40} />);
  rerender(<DotLoader value={40} status="done" />);
  expect(screen.queryByRole("progressbar")).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("Done");
  expect(lit()).toBe(5);
  rerender(<DotLoader status="error" labels={{ error: "No connection" }} />);
  expect(screen.getByRole("status").textContent).toBe("No connection");
  expect(lit()).toBe(9);
});

test("empty has its own sign and words", () => {
  render(<DotLoader status="empty" />);
  expect(screen.getByRole("status").textContent).toBe("Nothing there");
  expect(lit()).toBe(3);
});

test("in every pattern the dots start at different times", () => {
  for (const pattern of ["wave", "ripple", "orbit", "spiral", "snake", "rain", "twinkle"] as const) {
    const { unmount } = render(<DotLoader pattern={pattern} />);
    const waits = [...document.querySelectorAll<SVGElement>("[data-moving] circle")].map(({ style }) => style.getPropertyValue("--wait"));
    expect(new Set(waits).size).toBeGreaterThan(5);
    unmount();
  }
});

test("the examples render", () => {
  render(<><Basic /><Files /><Patterns /></>);
  expect(screen.getAllByRole("status").length).toBe(12);
});

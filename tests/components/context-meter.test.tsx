import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ContextMeter } from "@/components/presets/context-meter";
import Bar from "@/registry/examples/context-meter/bar";
import Basic from "@/registry/examples/context-meter/basic";
import InBar from "@/registry/examples/context-meter/button";

afterEach(() => vi.useRealTimers());
const squares = () => [...screen.getByRole("meter").querySelectorAll(":scope > span > span")];
const full = () => squares().filter(({ className }) => !className.includes("opacity-0")).length;

test("the examples render", () => {
  for (const Example of [Basic, Bar, InBar]) render(<Example />).unmount();
});

test("the grid fills with the tokens, and even the smallest part gets a square", () => {
  const { rerender } = render(<ContextMeter view="grid" limit={1000} parts={[{ name: "Tools", value: 1 }, { name: "Chat", value: 99 }]} />);
  expect(squares()).toHaveLength(200);
  expect(full()).toBe(20);
  expect(squares()[0].className).not.toBe(squares()[1].className);
  rerender(<ContextMeter view="grid" limit={1000} parts={[{ name: "Tools", value: 500 }, { name: "Chat", value: 900 }]} />);
  expect(full()).toBe(200);
  expect(screen.getByRole("meter").getAttribute("aria-valuenow")).toBe("100");
  rerender(<ContextMeter view="grid" limit={0} parts={[]} />);
  expect(full()).toBe(0);
});

test("sending fills it, and compacting makes room again", async () => {
  vi.useFakeTimers();
  render(<Basic />);
  const now = () => Number(screen.getByRole("meter").getAttribute("aria-valuenow"));
  const first = now();
  for (let turn = 0; turn < 12; turn++) fireEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(now()).toBe(100);
  fireEvent.click(screen.getByRole("button", { name: "Compact" }));
  await act(() => vi.advanceTimersByTimeAsync(1300));
  expect(now()).toBeLessThan(first + 10);
  expect(screen.getByText(/short summary now/)).toBeTruthy();
});

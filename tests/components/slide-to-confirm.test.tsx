import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { SlideToConfirm } from "@/components/presets/slide-to-confirm";
import Basic from "@/registry/examples/slide-to-confirm/basic";
import Problem from "@/registry/examples/slide-to-confirm/problem";

/** The way is 256 pixels long in these tests: 300 wide, and 44 for the knob. */
function setUp(onConfirm: () => unknown) {
  const { container } = render(<SlideToConfirm action="Send $240" done="Sent" onConfirm={onConfirm} />);
  const track = container.querySelector<HTMLElement>("[data-slot=slide-to-confirm]")!;
  Object.defineProperty(track, "clientWidth", { value: 300 });
  Object.defineProperty(track, "clientHeight", { value: 44 });
  const knob = screen.getByRole("button", { name: "Send $240" });
  const slide = (...stops: number[]) => {
    fireEvent.pointerDown(knob, { button: 0, clientX: 0 });
    for (const clientX of stops) fireEvent.pointerMove(knob, { clientX });
    fireEvent.pointerUp(knob);
    fireEvent.click(knob);
  };
  return { track, slide, knob };
}

test("the examples render", () => {
  for (const Example of [Basic, Problem]) render(<Example />).unmount();
});

test("sliding to the end does it once", async () => {
  const onConfirm = vi.fn();
  const { track, slide } = setUp(onConfirm);
  slide(100, 256);
  slide(256);
  await act(async () => {});
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(track.dataset.state).toBe("done");
  expect(screen.getByRole("status").textContent).toBe("Sent");
});

test("letting go early or sliding back does nothing", () => {
  const onConfirm = vi.fn();
  const { track, slide } = setUp(onConfirm);
  slide(150);
  slide(256, 60);
  expect(onConfirm).not.toHaveBeenCalled();
  expect(track.style.getPropertyValue("--at")).toBe("0");
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("a press asks first", async () => {
  const onConfirm = vi.fn();
  const { knob } = setUp(onConfirm);
  fireEvent.click(knob);
  await screen.findByRole("dialog", { name: "Send $240?" });
  expect(onConfirm).not.toHaveBeenCalled();
  fireEvent.click(screen.getAllByRole("button", { name: "Send $240" }).at(-1)!);
  await act(async () => {});
  expect(onConfirm).toHaveBeenCalledTimes(1);
});

test("a failure sends the knob back and says why", async () => {
  const { track, slide } = setUp(() => Promise.reject(new Error("No money was sent.")));
  slide(256);
  await screen.findByText("No money was sent.");
  expect(track.dataset.state).toBe("idle");
  expect(track.style.getPropertyValue("--at")).toBe("0");
});

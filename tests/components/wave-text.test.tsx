import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { WaveText } from "@/components/presets/wave-text";
import Basic from "@/registry/examples/wave-text/basic";
import Links from "@/registry/examples/wave-text/links";
import OnDemand from "@/registry/examples/wave-text/on-demand";

let made: { onfinish?: () => void }[];
beforeEach(() => {
  made = [];
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
  Element.prototype.animate = () => {
    made.push({});
    return made.at(-1) as unknown as Animation;
  };
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});
const copies = () => document.querySelectorAll("[data-slot=wave-text] > [aria-hidden] > span").length;

test("the link around it starts one wave, and it cleans up", () => {
  render(<a href="#hi"><WaveText>Say hi</WaveText></a>);
  const link = screen.getByRole("link", { name: "Say hi" });
  expect(copies()).toBe(0);
  fireEvent.pointerEnter(link);
  expect(copies()).toBe(5);
  const count = made.length;
  fireEvent.pointerEnter(link);
  expect(made.length).toBe(count);
  act(() => made.at(-1)!.onfinish!());
  expect(copies()).toBe(0);
});

test("a new play value plays it, the first one does not", () => {
  const { rerender } = render(<WaveText play={1}>Hi</WaveText>);
  expect(copies()).toBe(0);
  rerender(<WaveText play={2}>Hi</WaveText>);
  expect(copies()).toBe(2);
});

test("nothing moves with reduced motion", () => {
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
  render(<WaveText>Hi</WaveText>);
  fireEvent.pointerEnter(screen.getByText("Hi").parentElement!);
  expect(copies()).toBe(0);
});

test("the examples play", () => {
  vi.useFakeTimers();
  render(<><Basic /><Links /></>);
  act(() => vi.advanceTimersByTime(1000));
  expect(copies()).toBe(15);
  render(<OnDemand />);
  fireEvent.click(screen.getByRole("button", { name: "Add one" }));
  expect(copies()).toBe(15 + 16);
});

test("new words or a page that goes away in the middle of a wave break nothing", () => {
  const cancel = vi.fn();
  // As in a browser: canceling the wave takes the copies away.
  vi.spyOn(Element.prototype, "getAnimations").mockImplementation(() => {
    const wave = made.at(-1) as { oncancel?: () => void } | undefined;
    return [{ cancel: () => (cancel(), wave?.oncancel?.()) } as unknown as Animation];
  });
  const { rerender, unmount } = render(<WaveText play={1}>3 people</WaveText>);
  rerender(<WaveText play={2}>4 people</WaveText>);
  expect(copies()).toBe(7);
  rerender(<WaveText play={2}>5 people</WaveText>);
  expect(cancel).toHaveBeenCalled();
  expect(copies()).toBe(0);
  expect(screen.getByText("5 people")).toBeTruthy();
  rerender(<WaveText play={3}>5 people</WaveText>);
  expect(copies()).toBe(7);
  expect(() => unmount()).not.toThrow();
});

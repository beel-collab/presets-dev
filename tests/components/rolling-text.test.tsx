import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { matchPlaces, RollingText } from "@/components/presets/rolling-text";
import Basic from "@/registry/examples/rolling-text/basic";
import Board from "@/registry/examples/rolling-text/board";

afterEach(() => vi.restoreAllMocks());

const match = (from: string, to: string) => [...matchPlaces([...from], [...to])].sort(([a], [b]) => a - b).map(([i, j]) => `${from[j]}${to[i]}`).join(" ");

test("numbers are matched from the end, words from the start", () => {
  expect(match("$9,480", "$12,310")).toBe("$$ 92 ,, 43 81 00");
  expect(match("Gate 9", "Gate 10")).toBe("GG aa tt ee    90");
  expect(match("On time", "Delayed")).toBe("OD ne  l ta iy me ed");
  expect(match("On time", "7 min late")).toBe("O7 n   m ti in m  el");
  expect(match("4.8k", "12.1k")).toBe("42 .. 81 kk");
  expect(match("Closed", "Delayed")).toBe("CD le ol sa ee dd");
});

test("only changed letters roll, down for a lower number, and the text stays whole", () => {
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
  const moves: string[][] = [];
  Element.prototype.animate = function (frames) {
    if ("translate" in frames!) moves.push(frames.translate as string[]);
    return {} as Animation;
  } as typeof Element.prototype.animate;
  const { container, rerender } = render(<RollingText>14:12</RollingText>);
  rerender(<RollingText>14:09</RollingText>);
  expect(moves.filter(([from, to]) => from !== to)).toHaveLength(4);
  expect(moves.some(([from]) => from === "0px -120%")).toBe(true);
  expect(container.querySelector("[data-slot=rolling-text] > span")!.textContent).toBe("14:09");
});

test("the examples change", () => {
  render(<><Basic /><Board /></>);
  fireEvent.click(screen.getByRole("button", { name: "Update" }));
  expect(screen.getByText("14:12")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Next step" }));
  expect(screen.getByText("Ready")).toBeTruthy();
});

import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { type DrawingLine, DrawingPad, drawingToSvg } from "@/components/presets/drawing-pad";
import { toShape } from "@/components/presets/drawing-pad-shapes";
import Basic from "@/registry/examples/drawing-pad/basic";

const around = (x: number, y: number, rx: number, ry: number, shake: number) =>
  Array.from({ length: 60 }, (_, index) => {
    const turn = (index / 59) * 6.1;
    const r = 1 + Math.sin(index * 1.7) * shake;
    return { x: x + Math.cos(turn) * rx * r, y: y + Math.sin(turn) * ry * r };
  });
const along = (...corners: [number, number][]) =>
  corners.slice(1).flatMap(([x, y], index) => Array.from({ length: 15 }, (_, step) => ({ x: corners[index][0] + ((x - corners[index][0]) * step) / 14, y: corners[index][1] + ((y - corners[index][1]) * step) / 14 })));

test("knows a rough circle, an oval, a box and a line, and leaves the rest alone", () => {
  expect(toShape(around(200, 200, 80, 74, 0.04))).toMatch(/^M12[\d.]+ [\d.]+a([\d.]+) \1 /);
  expect(toShape(around(200, 200, 120, 60, 0.04))).toMatch(/^M.*a1[12][\d.]+ [56]/);
  expect(toShape(along([10, 10], [210, 14], [206, 120], [12, 116], [13, 12]))).toMatch(/h.*q.*v.*z$/);
  expect(toShape(along([10, 50], [300, 56]))).toBe("M10 53H300");
  expect(toShape(along([10, 10], [100, 200], [190, 10]))).toBeUndefined();
  expect(toShape(along([10, 10], [20, 14]))).toBeUndefined();
});

test("undo first brings the own line back, then takes it away", () => {
  const change = vi.fn();
  const lines: DrawingLine[] = [{ color: "blue", path: "M0 0H90", drawn: "M0 0L45 2L90 1" }];
  render(<DrawingPad defaultValue={lines} onValueChange={change} />);
  const undo = screen.getByRole("button", { name: "Undo" });
  fireEvent.click(undo);
  expect(change).toHaveBeenLastCalledWith([{ color: "blue", path: "M0 0L45 2L90 1" }]);
  fireEvent.keyDown(undo, { key: "z", metaKey: true });
  expect(change).toHaveBeenLastCalledWith([]);
  expect(undo.getAttribute("aria-disabled")).toBe("true");
});

test("clear empties the pad and says so", () => {
  render(<Basic />);
  expect(screen.getByRole("img", { name: "Drawing, 32 lines" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(screen.getByRole("img", { name: "Empty drawing" })).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("Drawing cleared.");
});

test("a picture has the colors of the page", () => {
  document.documentElement.style.setProperty("--info", "rgb(1 2 3)");
  expect(drawingToSvg([{ color: "blue", path: "M0 0H9" }])).toContain('<path d="M0 0H9" stroke="rgb(1 2 3)"/>');
});

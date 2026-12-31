import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { SignaturePad } from "@/components/presets/signature-pad";
import { makeStroke, readSignature, strokesToSvg, writtenUntil } from "@/components/presets/signature-ink";

const line = (y: number) => makeStroke([10, 60, 120].map((x) => ({ x, y: y + x / 10, r: 1, time: x })));
const saved = strokesToSvg([line(10), line(40)]);

test("undo takes away one line at a time, and clear takes away all of them", () => {
  const change = vi.fn();
  render(<SignaturePad defaultValue={saved} onValueChange={change} />);
  const lines = () => screen.getByRole("img", { name: "Signature" }).querySelectorAll("g").length;
  expect(lines()).toBe(2);
  fireEvent.click(screen.getByRole("button", { name: "Undo" }));
  expect(lines()).toBe(1);
  expect(change.mock.lastCall?.[0]).toContain("<g>");
  fireEvent.keyDown(screen.getByRole("button", { name: "Undo" }), { key: "z", ctrlKey: true });
  expect(lines()).toBe(0);
  expect(change).toHaveBeenLastCalledWith(null);
  expect(screen.getByRole("button", { name: "Undo" }).getAttribute("aria-disabled")).toBe("true");
});

test("clear empties the pad", () => {
  const change = vi.fn();
  render(<SignaturePad defaultValue={saved} onValueChange={change} />);
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(document.querySelectorAll("g").length).toBe(0);
  expect(change).toHaveBeenLastCalledWith(null);
});

test("a saved text only gives lines or a name", () => {
  expect(readSignature(saved).strokes.map(({ outline }) => outline)).toEqual([line(10).outline, line(40).outline]);
  expect(readSignature('<svg><text x="16">Lena &#38; Co</text></svg>').name).toBe("Lena & Co");
  expect(readSignature('<svg><script>alert(1)</script><image href="https://example.com"/></svg>')).toEqual({ name: "", strokes: [] });
});

test("a saved line knows the way of the pen, so it can be written again", () => {
  const { strokes } = readSignature(saved);
  expect(strokes[0].points.map(({ x }) => Math.round(x))).toEqual([10, 60, 120]);
  expect(strokes[0].points[1].r).toBeCloseTo(1, 1);
  expect(writtenUntil(strokes, 0)).toEqual([]);
  expect(writtenUntil(strokes, 0.25)).toHaveLength(1);
  expect(writtenUntil(strokes, 0.25)[0].points.at(-1)?.x).toBeLessThan(120);
  expect(writtenUntil(strokes, 1)).toEqual(strokes);
});

test("replay writes it again and then shows all of it, without a change", async () => {
  const change = vi.fn();
  render(<SignaturePad defaultValue={saved} replay onValueChange={change} />);
  const lines = () => document.querySelectorAll("svg[role=img] g").length;
  fireEvent.click(screen.getByRole("button", { name: "Replay" }));
  expect(lines()).toBe(0);
  await vi.waitFor(() => expect(lines()).toBe(2), { timeout: 3000 });
  expect(change).not.toHaveBeenCalled();
});

test("save gives a file with the name you passed", async () => {
  const names: string[] = [];
  URL.createObjectURL = () => "blob:signature";
  URL.revokeObjectURL = () => {};
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    names.push(this.download);
  });
  render(<SignaturePad defaultValue={saved} fileName="lena" />);
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: /^SVG/ }));
  expect(names).toEqual(["lena.svg"]);
  expect(screen.getByText("Saved as lena.svg.")).toBeTruthy();
  click.mockRestore();
});

import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { createHighlighter } from "@/components/presets/code-block-highlight";
import { CodeSteps } from "@/components/presets/code-steps";
import { newLines, toPieces } from "@/components/presets/code-steps-match";
import Basic from "@/registry/examples/code-steps/basic";
import Long from "@/registry/examples/code-steps/long";

const read = (code: string, before?: ReturnType<typeof toPieces>) => toPieces(createHighlighter()(code, "ts"), before);
const idOf = (lines: ReturnType<typeof toPieces>, text: string) => lines.flat().find((piece) => piece.text === text)?.id;

test("words that stay keep their id, also when the line moves into a block", () => {
  const before = read("const a = load(id);\nreturn a;");
  const after = read("for (;;) {\n  const a = load(id, 5);\n}\nreturn a;", before);
  expect(idOf(after, "load")).toBe(idOf(before, "load"));
  expect(idOf(after, "return")).toBe(idOf(before, "return"));
  expect(before.flat().map(({ id }) => id)).not.toContain(idOf(after, "for"));
  const ids = after.flat().flatMap(({ id }) => id ?? []);
  expect(new Set(ids).size).toBe(ids.length);
});

test("new lines are found, and a line that only moved in is not new", () => {
  expect(newLines("a();\nb();", "if (x) {\n  a();\n}\nb();")).toEqual([0, 2]);
});

test("steps on and back, and stops at the ends", () => {
  const onStepChange = vi.fn();
  const { container } = render(<CodeSteps onStepChange={onStepChange} steps={[{ title: "One", code: "one();" }, { title: "Two", code: "one();\ntwo();" }]} />);
  const shown = () => container.querySelector("code")?.textContent;
  expect(shown()).toBe("one();");
  fireEvent.click(screen.getByRole("button", { name: "Next step" }));
  expect(shown()).toBe("one();\ntwo();");
  expect(screen.getByText("Step 2: Two")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Next step" }));
  expect(onStepChange.mock.calls).toEqual([[1]]);
  fireEvent.click(screen.getByRole("button", { name: /^1/ }));
  expect(shown()).toBe("one();");
});

test("the examples render", () => {
  render(<><Basic /><Long /></>);
  expect(screen.getAllByRole("region")).toHaveLength(2);
});

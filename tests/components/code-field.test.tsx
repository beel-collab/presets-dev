import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { CodeField } from "@/components/presets/code-field";

// The look of a full box and the next box hangs on this mark.
test("only the boxes with a character are marked as filled", () => {
  const { container } = render(<CodeField aria-label="Code" defaultValue="428" />);
  const boxes = [...container.querySelectorAll("[data-slot=code-field] input[aria-label], [data-slot=code-field] input[id]")];
  expect(boxes.map((box) => box.hasAttribute("data-filled"))).toEqual([true, true, true, false, false, false]);
});

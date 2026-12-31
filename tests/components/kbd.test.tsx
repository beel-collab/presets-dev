import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { Kbd } from "@/components/presets/kbd";

test.each(["mod++", "+", "mod+k", "g i", "mod+k ", " ", ""])("draws %j without an error", (keys) => {
  expect(() => render(<Kbd keys={keys} />)).not.toThrow();
});

test("the plus key shows", () => {
  const { container } = render(<Kbd keys="shift++" />);
  expect(container.textContent).toContain("+");
});

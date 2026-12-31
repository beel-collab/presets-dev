import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { ScrubInput } from "@/components/presets/scrub-input";

test("writes 1,500 with a comma, and without one while people type", () => {
  render(<ScrubInput label="W" aria-label="Width" defaultValue={1500} />);
  const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Width" });
  expect(box.value).toBe("1,500");
  fireEvent.focus(box);
  expect(box.value).toBe("1500");
  expect(box.value.slice(box.selectionStart!, box.selectionEnd!)).toBe("1500");
  fireEvent.change(box, { target: { value: "15000" } });
  fireEvent.blur(box);
  expect(box.value).toBe("15,000");
});

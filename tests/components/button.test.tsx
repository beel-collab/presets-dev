import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Button } from "@/components/presets/button";

test("a height of your own takes the place of the usual one, also where people use a finger", () => {
  render(<Button className="h-auto">Two lines</Button>);
  const { className } = screen.getByRole("button");
  expect(className).toContain("h-auto");
  // A class such as "pointer-coarse:h-9" would win over "h-auto" on phones.
  expect(className).not.toMatch(/(^|\s)(pointer-coarse:)?h-[\d(]/);
});

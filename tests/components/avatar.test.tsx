import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Avatar } from "@/components/presets/avatar";

test("a status is said in words, after the name", () => {
  const { container } = render(<Avatar name="Lena Hoff" status="away" className="mt-2" />);
  expect(container.textContent).toBe("LHLena HoffAway");
  expect(container.querySelector("[data-slot=avatar]")!.className).toContain("mask-");
});

test("without a status it is one element, as before", () => {
  const { container } = render(<Avatar name="Lena Hoff" data-testid="face" />);
  expect(container.firstElementChild).toBe(screen.getByTestId("face"));
  expect(screen.getByTestId("face").className).not.toContain("mask-");
});

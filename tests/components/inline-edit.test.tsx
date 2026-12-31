import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { InlineEdit } from "@/components/presets/inline-edit";

test("shows a pen beside text people can change, and none beside text they cannot", () => {
  const { container, rerender } = render(<InlineEdit label="Boat" defaultValue="Heron" />);
  expect(screen.getByRole("button", { name: "Heron" })).toBeTruthy();
  expect(container.querySelector("svg")?.classList.contains("opacity-0")).toBe(false);
  rerender(<InlineEdit label="Boat" defaultValue="Heron" disabled />);
  expect(container.querySelector("svg")).toBeNull();
});

import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { SearchField } from "@/components/presets/search-field";

test("the clear button empties the box, gives it focus again and goes away", () => {
  render(<SearchField aria-label="Search" defaultValue="har" />);
  const box = screen.getByRole<HTMLInputElement>("searchbox", { name: "Search" });
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(box.value).toBe("");
  expect(document.activeElement).toBe(box);
  expect(screen.queryByRole("button")).toBeNull();
});

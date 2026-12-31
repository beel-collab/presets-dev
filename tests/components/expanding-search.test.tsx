import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { ExpandingSearch } from "@/components/presets/expanding-search";
import Basic from "@/registry/examples/expanding-search/basic";
import Start from "@/registry/examples/expanding-search/start";

const button = () => screen.queryByRole("button", { name: "Search recipes" });
const field = () => screen.getByRole<HTMLInputElement>("searchbox", { hidden: true });

test("the examples render", () => {
  for (const Example of [Basic, Start]) render(<Example />).unmount();
});

test("it opens into the field, and Esc clears, then closes", () => {
  render(<ExpandingSearch aria-label="Search recipes" />);
  fireEvent.click(button()!);
  expect(button()).toBeNull();
  expect(document.activeElement).toBe(field());
  fireEvent.change(field(), { target: { value: "rye" } });
  fireEvent.keyDown(field(), { key: "Escape" });
  expect(field().value).toBe("");
  expect(button()).toBeNull();
  fireEvent.keyDown(field(), { key: "Escape" });
  expect(document.activeElement).toBe(button());
});

test("it closes when people leave it empty, and stays with text", () => {
  render(<ExpandingSearch aria-label="Search recipes" />);
  fireEvent.click(button()!);
  fireEvent.change(field(), { target: { value: "rye" } });
  fireEvent.blur(field());
  expect(button()).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  fireEvent.blur(field());
  expect(button()).toBeTruthy();
});

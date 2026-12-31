import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { LogoGrid } from "@/components/presets/logo-grid";
import Basic from "@/registry/examples/logo-grid/basic";
import Still from "@/registry/examples/logo-grid/still";

test("links are named by the logo and the label, and logos without a link are not links", () => {
  const { unmount } = render(<Basic />);
  expect(screen.getByRole("link", { name: "Notion Connect" }).getAttribute("href")).toBe("#connect-notion");
  unmount();
  render(<Still />);
  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.getAllByRole("listitem")).toHaveLength(5);
});

test("a name stands in for a logo that is missing", () => {
  render(<LogoGrid logos={[{ name: "Willow Street" }]} />);
  expect(screen.getByText("Willow Street")).toBeTruthy();
});

test("the light follows the pointer", () => {
  render(<Still />);
  const list = screen.getByRole("list");
  fireEvent.pointerMove(list, { clientX: 40, clientY: 25 });
  expect(list.style.getPropertyValue("--x")).toBe("40px");
  expect(list.style.getPropertyValue("--y")).toBe("25px");
});

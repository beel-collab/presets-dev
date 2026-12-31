import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { QuickActions } from "@/components/presets/quick-actions";
import Basic from "@/registry/examples/quick-actions/basic";
import Links from "@/registry/examples/quick-actions/links";

test("the examples render", () => {
  for (const Example of [Basic, Links]) render(<Example />).unmount();
});

test("opens actions with names, runs one and closes", async () => {
  const onSelect = vi.fn();
  render(<QuickActions label="Add" actions={[{ label: "Photo", icon: null, onSelect }, { label: "Help", icon: null, href: "#help" }, { label: "Cost", icon: null, disabled: true, onSelect }]} />);
  fireEvent.click(screen.getByRole("button", { name: "Add" }));
  await screen.findByRole("menu");
  expect(screen.getByRole("menuitem", { name: "Help" }).getAttribute("href")).toBe("#help");
  fireEvent.click(screen.getByRole("menuitem", { name: "Cost" }));
  expect(onSelect).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("menuitem", { name: "Photo" }));
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Add", hidden: true }).getAttribute("aria-expanded")).toBe("false");
});

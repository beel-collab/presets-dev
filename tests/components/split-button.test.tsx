import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { SplitButton } from "@/components/presets/split-button";
import Basic from "@/registry/examples/split-button/basic";
import Looks from "@/registry/examples/split-button/looks";
import Remember from "@/registry/examples/split-button/remember";

const actions = [
  { id: "now", label: "Send now" },
  { id: "later", label: "Send later" },
];
const openMenu = async () => {
  fireEvent.click(screen.getByRole("button", { name: "More options" }));
  return screen.findByRole("menu");
};

test("the examples render", () => {
  for (const Example of [Basic, Remember, Looks]) render(<Example />).unmount();
});

test("an action in the menu runs at once, and the button stays the same", async () => {
  const onRun = vi.fn();
  render(<SplitButton actions={actions} onRun={onRun} />);
  await openMenu();
  expect(screen.queryByRole("menuitem", { name: "Send now" })).toBeNull();
  fireEvent.click(screen.getByRole("menuitem", { name: "Send later" }));
  expect(onRun.mock.calls).toEqual([["later"]]);
  expect(screen.getByRole("group", { name: "Send now" })).toBeTruthy();
});

test("with remember, picking changes the button and runs nothing", async () => {
  const onRun = vi.fn();
  const onValueChange = vi.fn();
  render(<SplitButton remember actions={actions} onRun={onRun} onValueChange={onValueChange} />);
  await openMenu();
  fireEvent.click(screen.getByRole("menuitemradio", { name: "Send later" }));
  expect(onRun).not.toHaveBeenCalled();
  expect(onValueChange.mock.calls).toEqual([["later"]]);
  const main = screen.getByRole("group", { name: "Send later" }).querySelector("button")!;
  fireEvent.click(main);
  expect(onRun.mock.calls).toEqual([["later"]]);
});

test("loading blocks both buttons", () => {
  const onRun = vi.fn();
  render(<SplitButton loading actions={actions} onRun={onRun} />);
  for (const button of screen.getAllByRole("button")) fireEvent.click(button);
  expect(onRun).not.toHaveBeenCalled();
  expect(screen.queryByRole("menu")).toBeNull();
});

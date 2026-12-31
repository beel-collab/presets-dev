import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { ShortcutRecorder } from "@/components/presets/shortcut-recorder";
import { isShortcut } from "@/components/presets/shortcut-recorder-keys";
import Basic from "@/registry/examples/shortcut-recorder/basic";
import Single from "@/registry/examples/shortcut-recorder/single";

// The test browser is not a Mac, so "mod" is Ctrl.
const key = (name: string, code: string, held = {}) => ({ key: name, code, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...held });
const start = (label = "Search") => {
  const box = screen.getByRole("button", { name: new RegExp(`^${label}`) });
  fireEvent.click(box);
  return box;
};

test("the examples render", () => {
  for (const Example of [Basic, Single]) render(<Example />).unmount();
});

test("takes the pressed keys, and the app does not see them", () => {
  const onValueChange = vi.fn();
  const app = vi.fn();
  document.body.addEventListener("keydown", app);
  render(<ShortcutRecorder label="Search" onValueChange={onValueChange} />);
  const box = start();
  fireEvent.keyDown(box, key("Control", "ControlLeft", { ctrlKey: true }));
  fireEvent.keyDown(box, key("K", "KeyK", { ctrlKey: true, shiftKey: true }));
  expect(onValueChange.mock.calls).toEqual([["mod+shift+k"]]);
  expect(app).not.toHaveBeenCalled();
  fireEvent.keyDown(box, key("j", "KeyJ", { ctrlKey: true }));
  expect(onValueChange).toHaveBeenCalledTimes(1);
  document.body.removeEventListener("keydown", app);
});

test("says why keys can't be used", () => {
  const onValueChange = vi.fn();
  render(<ShortcutRecorder label="Search" taken={{ "shift+mod+p": "Print" }} onValueChange={onValueChange} />);
  const box = start();
  const status = screen.getByRole("status");
  fireEvent.keyDown(box, key("k", "KeyK"));
  expect(status.textContent).toContain("Hold one of these too");
  fireEvent.keyDown(box, key("c", "KeyC", { ctrlKey: true }));
  expect(status.textContent).toContain("The browser uses this to copy.");
  fireEvent.keyDown(box, key("P", "KeyP", { ctrlKey: true, shiftKey: true }));
  expect(status.textContent).toContain("“Print” uses this.");
  expect(screen.queryByRole("button", { name: "Use it here instead" })).toBeNull();
  expect(onValueChange).not.toHaveBeenCalled();
});

test("takes keys from another command", () => {
  render(<Basic />);
  const box = start("Mark as ready");
  fireEvent.keyDown(box, key("k", "KeyK", { ctrlKey: true }));
  fireEvent.click(screen.getByRole("button", { name: "Use it here instead" }));
  expect(screen.getByRole("button", { name: /^Mark as ready.*Control.*K/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: /^Search.*Add keys/ })).toBeTruthy();
});

test("Escape keeps the old keys, Backspace takes them away", () => {
  const onValueChange = vi.fn();
  render(<ShortcutRecorder label="Search" defaultValue="mod+k" onValueChange={onValueChange} />);
  const box = start();
  fireEvent.keyDown(box, key("Escape", "Escape"));
  expect(onValueChange).not.toHaveBeenCalled();
  start();
  fireEvent.keyDown(box, key("Backspace", "Backspace"));
  expect(onValueChange.mock.calls).toEqual([[null]]);
});

test("knows a shortcut when Option or Shift change the sign", () => {
  expect(isShortcut(key("˜", "KeyN", { altKey: true }), "alt+n")).toBe(true);
  expect(isShortcut(key("Dead", "KeyN", { altKey: true }), "alt+n")).toBe(true);
  expect(isShortcut(key("?", "Slash", { shiftKey: true, ctrlKey: true }), "shift+mod+/")).toBe(true);
  expect(isShortcut(key("k", "KeyK", { ctrlKey: true, altKey: true }), "mod+k")).toBe(false);
});

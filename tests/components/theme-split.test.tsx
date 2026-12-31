import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ThemeSplit } from "@/components/presets/theme-split";
import Basic from "@/registry/examples/theme-split/basic";
import Header from "@/registry/examples/theme-split/header";

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(document, "startViewTransition");
});

test("the button says and gives the other theme", () => {
  const change = vi.fn();
  const { rerender } = render(<ThemeSplit value="light" onValueChange={change} />);
  fireEvent.click(screen.getByRole("button", { name: "Switch to dark" }));
  expect(change).toHaveBeenLastCalledWith("dark");
  rerender(<ThemeSplit value="dark" onValueChange={change} />);
  fireEvent.click(screen.getByRole("button", { name: "Switch to light" }));
  expect(change).toHaveBeenLastCalledWith("light");
});

test("a press before the theme is known does nothing", () => {
  const change = vi.fn();
  render(<ThemeSplit value={undefined} onValueChange={change} />);
  fireEvent.click(screen.getByRole("button"));
  expect(change).not.toHaveBeenCalled();
});

test("the theme changes inside the view transition, and nothing stays behind", async () => {
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
  const animate = vi.fn();
  Element.prototype.animate = animate;
  const change = vi.fn();
  let finish = () => {};
  Object.assign(document, {
    startViewTransition: (update: () => void) => {
      expect(change).not.toHaveBeenCalled();
      update();
      return { ready: Promise.resolve(), finished: new Promise<void>((done) => (finish = done)), skipTransition: () => {} };
    },
  });
  const styles = document.head.childElementCount;
  render(<ThemeSplit value="light" onValueChange={change} />);
  await act(async () => void fireEvent.click(screen.getByRole("button")));
  expect(change).toHaveBeenCalledOnce();
  expect(animate.mock.calls[0][1].pseudoElement).toBe("::view-transition-new(root)");
  expect(document.head.childElementCount).toBe(styles + 1);
  await act(async () => finish());
  expect(document.head.childElementCount).toBe(styles);
});

test("the examples render", () => {
  render(<><Basic /><Header /></>);
  expect(screen.getAllByRole("button").length).toBe(2);
});

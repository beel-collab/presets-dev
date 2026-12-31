import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { ImageZoom } from "@/components/presets/image-zoom";
import Basic from "@/registry/examples/image-zoom/basic";
import Plan from "@/registry/examples/image-zoom/plan";

const button = () => screen.getByRole("button", { name: "Look closer" });

test("the button and the keys open, move and close the lens", () => {
  const onPointChange = vi.fn();
  render(<ImageZoom src="/a.jpg" alt="A coat" onPointChange={onPointChange} />);
  fireEvent.click(button());
  expect(onPointChange).toHaveBeenLastCalledWith({ x: 0.5, y: 0.5 });
  expect(button().getAttribute("aria-pressed")).toBe("true");
  fireEvent.keyDown(button(), { key: "ArrowRight" });
  expect(onPointChange).toHaveBeenLastCalledWith({ x: 0.54, y: 0.5 });
  fireEvent.keyDown(button(), { key: "Escape" });
  expect(onPointChange).toHaveBeenLastCalledWith(null);
});

test("the large file is only asked for when the lens opens", () => {
  const { container } = render(<ImageZoom src="/a.jpg" zoomSrc="/large.jpg" alt="A coat" />);
  expect(container.querySelector('[src="/large.jpg"]')).toBeNull();
  fireEvent.click(button());
  expect(container.querySelector('[src="/large.jpg"]')).not.toBeNull();
});

test("says when the picture does not load, and drops the lens", () => {
  render(<ImageZoom src="/a.jpg" alt="A coat" />);
  fireEvent.error(screen.getByAltText("A coat"));
  expect(screen.getByText(/did not load/).textContent).toContain("It shows: A coat");
  expect(screen.queryByRole("button")).toBeNull();
});

test("the examples render", () => {
  render(<><Basic /><Plan /></>);
  fireEvent.click(screen.getByRole("button", { name: /The screw/ }));
  expect(screen.getByRole("button", { name: /The screw/ }).getAttribute("aria-pressed")).toBe("true");
});

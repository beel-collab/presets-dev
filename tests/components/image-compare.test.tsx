import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { ImageCompare } from "@/components/presets/image-compare";
import Basic from "@/registry/examples/image-compare/basic";
import Quality from "@/registry/examples/image-compare/quality";
import Vertical from "@/registry/examples/image-compare/vertical";

const pictures = { before: <img src="/a.jpg" alt="Old" />, after: <img src="/b.jpg" alt="New" /> };
const line = () => screen.getByRole<HTMLInputElement>("slider");

test("the keys move the line and stop at the ends", () => {
  const onValueChange = vi.fn();
  render(<ImageCompare {...pictures} onValueChange={onValueChange} />);
  fireEvent.keyDown(line(), { key: "ArrowRight" });
  expect(onValueChange).toHaveBeenLastCalledWith(55);
  fireEvent.keyDown(line(), { key: "End" });
  expect(onValueChange).toHaveBeenLastCalledWith(100);
  fireEvent.keyDown(line(), { key: "ArrowRight" });
  expect(onValueChange).toHaveBeenCalledTimes(2);
  expect(line().getAttribute("aria-valuetext")).toBe("100% Before, 0% After");
});

test("a value from outside stays where the parent says", () => {
  render(<ImageCompare {...pictures} value={30} />);
  fireEvent.keyDown(line(), { key: "Home" });
  expect(line().value).toBe("30");
});

test("says when a picture does not load", () => {
  render(<ImageCompare {...pictures} />);
  fireEvent.error(screen.getByAltText("New"));
  expect(screen.getAllByText("This picture did not load.")).toHaveLength(1);
});

test("the examples render", () => {
  render(<><Basic /><Quality /><Vertical /></>);
  expect(screen.getAllByRole("slider")).toHaveLength(3);
  fireEvent.click(screen.getByRole("radio", { name: "Original" }));
  expect(screen.getAllByRole<HTMLInputElement>("slider")[1].value).toBe("100");
});

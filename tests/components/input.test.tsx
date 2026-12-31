import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, test } from "vitest";
import { Input } from "@/components/presets/input";

test("text before and after the value is shown, and is not part of the value", () => {
  const ref = createRef<HTMLInputElement>();
  render(<Input ref={ref} aria-label="Weight" start="about" end="kg" defaultValue="2.4" name="weight" />);
  expect(screen.getByText("about")).toBeTruthy();
  expect(screen.getByText("kg")).toBeTruthy();
  expect(ref.current).toBe(screen.getByRole("textbox", { name: "Weight" }));
  expect(ref.current?.value).toBe("2.4");
});

test("pressing the text focuses the input, and a button inside keeps its own press", () => {
  render(<Input aria-label="Link" start="https://" end={<button type="button">Copy</button>} />);
  fireEvent.mouseDown(screen.getByRole("button"));
  expect(document.activeElement).toBe(document.body);
  fireEvent.mouseDown(screen.getByText("https://"));
  expect(document.activeElement).toBe(screen.getByRole("textbox"));
});

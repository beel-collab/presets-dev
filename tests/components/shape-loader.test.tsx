import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { ShapeLoader } from "@/components/presets/shape-loader";
import Basic from "@/registry/examples/shape-loader/basic";
import Sizes from "@/registry/examples/shape-loader/sizes";

const signs = () => document.querySelectorAll('path[data-on="true"]').length;

test("the end shows its sign and says it", () => {
  const { rerender } = render(<ShapeLoader labels={{ working: "Paying" }} />);
  expect(screen.getByRole("status").textContent).toBe("Paying");
  expect(signs()).toBe(0);
  rerender(<ShapeLoader status="done" />);
  expect(screen.getByRole("status").textContent).toBe("Done");
  expect(signs()).toBe(1);
  rerender(<ShapeLoader status="error" />);
  expect(signs()).toBe(2);
  rerender(<ShapeLoader status="idle" />);
  expect(screen.getByRole("status").textContent).toBe("");
});

test("the examples render and change", () => {
  render(<><Basic /><Sizes /></>);
  for (const [name, title] of [["Done", "Your app is live"], ["Empty", "Nothing to build"], ["Error", "The build failed"]]) {
    fireEvent.click(screen.getByRole("radio", { name }));
    expect(screen.getByText(title, { selector: "p" })).toBeTruthy();
  }
  // Trying again takes the button away, so the focus must stay in the card.
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(document.activeElement?.textContent).toBe("Building your app");
});

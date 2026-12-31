import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { sharedLetters, TextMorph } from "@/components/presets/text-morph";
import Basic from "@/registry/examples/text-morph/basic";
import Follow from "@/registry/examples/text-morph/follow";
import Price from "@/registry/examples/text-morph/price";

const shared = (a: string, b: string) => sharedLetters([...a], [...b]).map(([i]) => a[i]).join("");

test("groups of letters stay, and a single letter does not fly around", () => {
  expect(shared("Publishing", "Unpublish")).toBe("ublish");
  expect(shared("$24 per month", "$240 per year")).toBe("$24 per ");
  expect(shared("Delete", "Undo")).toBe("");
});

test("it is one plain text, also after a change", () => {
  const { container, rerender } = render(<TextMorph>Follow</TextMorph>);
  rerender(<TextMorph>Following</TextMorph>);
  expect(container.textContent).toBe("Following");
  rerender(<TextMorph>{""}</TextMorph>);
  rerender(<TextMorph>Back</TextMorph>);
  expect(container.textContent).toBe("Back");
});

test("the examples work", () => {
  render(<><Basic /><Follow /><Price /></>);
  fireEvent.click(screen.getByRole("button", { name: "Follow Mira Solberg" }));
  expect(screen.getByRole("button", { name: "Following Mira Solberg" })).toBeTruthy();
});

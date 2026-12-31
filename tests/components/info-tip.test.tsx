import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test } from "vitest";
import { InfoTip } from "@/components/presets/info-tip";
import Basic from "@/registry/examples/info-tip/basic";
import Field from "@/registry/examples/info-tip/field";
import Word from "@/registry/examples/info-tip/word";

test("the examples render", () => {
  for (const Example of [Basic, Word, Field]) render(<Example />).unmount();
});

test("a press opens and closes it, and keeps focus on the button", async () => {
  render(<InfoTip label="Return rate">Orders that came back.</InfoTip>);
  const button = screen.getByRole("button", { name: "About Return rate" });
  button.focus();
  fireEvent.click(button);
  const box = await screen.findByRole("dialog", { name: "Return rate" });
  expect(box.textContent).toBe("Orders that came back.");
  expect(button.getAttribute("aria-describedby")).toBe(box.id);
  expect(document.activeElement).toBe(button);
  fireEvent.click(button);
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("a word is its own button", () => {
  render(<InfoTip label="Net 30" word="net 30">30 days to pay.</InfoTip>);
  expect(screen.getByRole("button", { name: "net 30" })).toBeTruthy();
});

import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { BillingToggle } from "@/components/presets/billing-toggle";
import Basic from "@/registry/examples/billing-toggle/basic";
import Checkout from "@/registry/examples/billing-toggle/checkout";

const radio = (name: RegExp) => screen.getByRole("radio", { name });

test("starts with monthly and tells which period people choose", () => {
  const change = vi.fn();
  render(<BillingToggle onValueChange={change} saving="Save 20%" />);
  expect(radio(/Monthly/).getAttribute("aria-checked")).toBe("true");
  fireEvent.click(radio(/Yearly Save 20%/));
  expect(change).toHaveBeenCalledWith("yearly");
  expect(radio(/Yearly/).getAttribute("aria-checked")).toBe("true");
});

test("a controlled value stays until the owner changes it", () => {
  render(<BillingToggle value="monthly" />);
  fireEvent.click(radio(/Yearly/));
  expect(radio(/Monthly/).getAttribute("aria-checked")).toBe("true");
});

test("takes other words", () => {
  render(<BillingToggle labels={{ monthly: "Monatlich", yearly: "Jährlich" }} aria-label="Abrechnung" />);
  expect(screen.getByRole("radiogroup", { name: "Abrechnung" })).toBeTruthy();
  expect(radio(/Jährlich/)).toBeTruthy();
});

test("the prices in the examples follow", () => {
  const { unmount } = render(<Basic />);
  expect(screen.getByText("$288 billed once a year")).toBeTruthy();
  fireEvent.click(radio(/Monthly/));
  expect(screen.getAllByText("Billed every month")).toHaveLength(3);
  unmount();
  render(<Checkout />);
  fireEvent.click(radio(/Yearly/));
  expect(screen.getByText("$2,304")).toBeTruthy();
});

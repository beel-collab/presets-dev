import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Field, FieldLabel } from "@/components/presets/field";
import { MoneyInput } from "@/components/presets/money-input";

test("people can pick another currency, and the label stays with the amount", async () => {
  const pick = vi.fn();
  render(
    <Field>
      <FieldLabel>Amount</FieldLabel>
      <MoneyInput currencies={["USD", "EUR"]} onCurrencyChange={pick} defaultValue={25000} />
    </Field>,
  );
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Amount" }).value).toBe("250.00");
  const list = screen.getByRole("combobox", { name: "Currency" });
  list.focus();
  fireEvent.keyDown(list, { key: "ArrowDown" });
  const euro = await screen.findByRole("option", { name: /EUR/ });
  expect(euro.textContent).toContain("Euro");
  fireEvent.pointerDown(euro, { pointerType: "mouse" });
  fireEvent.mouseMove(euro);
  fireEvent.click(euro);
  expect(pick).toHaveBeenCalledWith("EUR");
});

test("a disabled field blocks the currency too", () => {
  render(
    <Field disabled>
      <MoneyInput aria-label="Amount" currencies={["USD", "EUR"]} />
    </Field>,
  );
  expect(screen.getByRole("combobox", { name: "Currency" }).getAttribute("aria-disabled") ?? screen.getByRole("combobox", { name: "Currency" }).hasAttribute("disabled")).toBeTruthy();
});

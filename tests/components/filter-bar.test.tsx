import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { FilterBar, type FilterField } from "@/components/presets/filter-bar";
import type { Filter } from "@/components/presets/filter-match";

const fields: FilterField[] = [
  { id: "state", label: "State", type: "options", options: [{ value: "open", label: "Open" }, { value: "paid", label: "Paid" }] },
  { id: "name", label: "Name", type: "text" },
  { id: "weight", label: "Weight", type: "number", unit: "kg" },
];

const show = (filters: Filter[], locale?: string) => {
  const onValueChange = vi.fn();
  render(<FilterBar fields={fields} defaultValue={filters} onValueChange={onValueChange} locale={locale} />);
  return onValueChange;
};

test.each([
  ["en-US", "1,250", 1250],
  ["en-US", "1,5", 1.5],
  ["en-US", "2,500.75", 2500.75],
  ["en-US", "1.5", 1.5],
  ["de-DE", "1.250", 1250],
  ["de-DE", "1,5", 1.5],
  ["fr-FR", "12 500", 12500],
  ["en-IN", "1,25,000", 125000],
])("in %s the number %s is read as %d", async (locale, typed, number) => {
  const onValueChange = show([{ field: "weight", operator: "at-least", value: 7 }], locale);
  await userEvent.click(screen.getByRole("button", { name: /7/, expanded: false }));
  fireEvent.change(await screen.findByRole("textbox"), { target: { value: typed } });
  fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
  if (screen.queryByRole("textbox")) fireEvent.submit(screen.getByRole("textbox"));
  expect(onValueChange).toHaveBeenLastCalledWith([{ field: "weight", operator: "at-least", value: number }]);
});

test("changing is to is not keeps the same button", async () => {
  show([{ field: "state", operator: "is", value: ["open"] }]);
  const words = screen.getByRole("button", { name: /\bis\b/ });
  await userEvent.click(words);
  await userEvent.click(await screen.findByRole("menuitemradio", { name: "is not" }).catch(() => screen.findByRole("menuitemcheckbox", { name: "is not" })));
  expect(words.isConnected).toBe(true);
  expect(words.textContent).toContain("is not");
});

test("Backspace in the menu of a filter does not delete the filter", async () => {
  const onValueChange = show([{ field: "state", operator: "is", value: ["open"] }]);
  await userEvent.click(screen.getByRole("button", { name: /\bis\b/ }));
  fireEvent.keyDown((await screen.findByRole("menu")), { key: "Backspace" });
  expect(onValueChange).not.toHaveBeenCalled();
});

test("taking out the last option leaves the list open until people are done", async () => {
  const onValueChange = show([{ field: "state", operator: "is", value: ["open"] }]);
  await userEvent.click(screen.getByRole("button", { name: /Open/ }));
  const box = await screen.findByRole("option", { name: /Open/ }).catch(() => screen.findByRole("checkbox", { name: /Open/ }));
  await userEvent.click(box);
  expect(onValueChange).toHaveBeenLastCalledWith([]);
  const other = screen.queryByRole("option", { name: /Paid/ }) ?? screen.getByRole("checkbox", { name: /Paid/ });
  await userEvent.click(other);
  expect(onValueChange).toHaveBeenLastCalledWith([{ field: "state", operator: "is", value: ["paid"] }]);
});

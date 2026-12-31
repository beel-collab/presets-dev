import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Invoices, type InvoicesProps } from "@/components/presets/invoices";
import type { Invoice } from "@/components/presets/invoices-sums";
import { Toaster } from "@/components/presets/toast";

const customer = { name: "Linden Hotel", email: "accounts@linden.example", address: "Street" };
const draft: Invoice = { id: "a", customer, lines: [{ id: "1", text: "Cups", quantity: 2, price: 1000 }, { id: "2", text: "", quantity: 1, price: null }], taxRate: 0, due: "2026-12-30", reminders: [], note: "" };
const late: Invoice = { ...draft, id: "b", number: 1001, lines: [draft.lines[0]], sent: "2026-12-01", due: "2026-12-10" };
const business = { name: "Test Pottery", address: "Quay", email: "hello@test.example", prefix: "TP-", pay: "Bank transfer", taxRate: 0, daysToPay: 14 };

function show(more: Partial<InvoicesProps>) {
  const props = { onSave: vi.fn(async () => {}), onSend: vi.fn(async () => {}), onRemind: vi.fn(async () => {}), ...more };
  render(<><Invoices pages={[]} current="/invoices" business={business} today="2026-12-21" user={{ name: "Lena", email: "lena@test.example" }} {...props} /><Toaster /></>);
  return props;
}
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

test("an invoice counts as sent only after it went out, without its empty lines", async () => {
  let finish = () => {};
  const onSend = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  const { onSave } = show({ invoices: [draft], onSend });
  await press("Send invoice");
  expect(onSend).toHaveBeenCalledExactlyOnceWith({ ...draft, number: 1001, sent: "2026-12-21", lines: [draft.lines[0]] });
  expect(screen.queryByText("TP-1001 sent to accounts@linden.example")).toBeNull();
  finish();
  expect((await screen.findAllByText("TP-1001 sent to accounts@linden.example")).length).toBeGreaterThan(0);
  await vi.waitFor(() => expect(onSave).toHaveBeenCalledWith("a", expect.objectContaining({ number: 1001, sent: "2026-12-21" })), 2000);
});

test("an invoice that did not go out stays a draft", async () => {
  show({ invoices: [draft], onSend: () => { throw new Error("no"); } });
  await press("Send invoice");
  expect((await screen.findAllByText("The invoice for Linden Hotel was not sent")).length).toBeGreaterThan(0);
  expect(screen.getByRole("button", { name: "Send invoice" })).toBeTruthy();
});

test("a reminder really goes out with the words people wrote, and they stay when it fails", async () => {
  const onRemind = vi.fn(async () => {}).mockRejectedValueOnce(new Error("no"));
  show({ invoices: [late], onRemind });
  await press("Send reminder");
  const dialog = within(await screen.findByRole("dialog"));
  const box = dialog.getByRole("textbox");
  await userEvent.clear(box);
  await userEvent.type(box, "Please pay");
  await userEvent.click(dialog.getByRole("button", { name: "Send reminder" }));
  expect(await dialog.findByText(/did not go out/)).toBeTruthy();
  await userEvent.click(dialog.getByRole("button", { name: "Send reminder" }));
  expect((await screen.findAllByText("Reminder sent to accounts@linden.example")).length).toBeGreaterThan(0);
  expect(onRemind).toHaveBeenLastCalledWith(expect.objectContaining({ id: "b" }), "Please pay");
});

test("without invoices it shows gray shapes", () => {
  show({});
  expect(screen.getByText("Loading the invoices")).toBeTruthy();
});

test("the paper says the amount due, and the amount paid after people mark it", async () => {
  show({ invoices: [late] });
  expect(screen.getByText("Amount due").nextElementSibling?.textContent).toMatch(/^\$/);
  await userEvent.click(screen.getByRole("button", { name: "Mark as paid" }));
  expect(screen.getByText("Amount paid")).toBeTruthy();
});

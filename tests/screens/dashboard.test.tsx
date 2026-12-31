import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { DashboardInvoices, type Invoice } from "@/components/presets/dashboard-invoices";
import { DashboardOverview } from "@/components/presets/dashboard-overview";
import { Toaster } from "@/components/presets/toast";

const open: Invoice = { id: 7, company: "Acme", amount: 1240, status: "Open", due: "2027-01-11" };
const usual = { invoices: [open], onCreate: vi.fn(), onStatusChange: vi.fn(), onDelete: vi.fn() };
const page = (props: Partial<Parameters<typeof DashboardInvoices>[0]>) => (
  <>
    <DashboardInvoices {...usual} {...props} />
    <Toaster />
  </>
);
const choose = async (name: string) => {
  await userEvent.click(screen.getByRole("button", { name: "Actions for invoice 7" }));
  await userEvent.click(await screen.findByRole("menuitem", { name }));
};
const table = () => screen.getByRole("table").textContent;

test("says that an invoice is paid only after the server saved it", async () => {
  let finish = () => {};
  const onStatusChange = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(page({ onStatusChange }));
  await choose("Mark as paid");
  expect(onStatusChange).toHaveBeenCalledExactlyOnceWith(7, "Paid");
  expect(screen.queryByText("Invoice 7 marked as paid")).toBeNull();
  finish();
  expect((await screen.findAllByText("Invoice 7 marked as paid")).length).toBeTruthy();
});

test("a change that was not saved goes back, and says so", async () => {
  const fail = () => Promise.reject(new Error("no"));
  render(page({ onStatusChange: fail, onDelete: fail }));
  await choose("Mark as paid");
  expect((await screen.findAllByText("Invoice 7 was not changed")).length).toBeTruthy();
  expect(table()).toContain("Open");
  await choose("Delete");
  expect((await screen.findAllByText("Invoice 7 was not deleted")).length).toBeTruthy();
  expect(table()).toContain("Acme");
});

test("a new invoice that was not added keeps what people typed", async () => {
  const onCreate = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValueOnce({ ...open, id: 8, company: "Globex" });
  render(page({ onCreate }));
  await userEvent.click(screen.getByRole("button", { name: "Add invoice" }));
  const form = within(await screen.findByRole("dialog"));
  await userEvent.type(form.getByLabelText("Company"), "Globex");
  await userEvent.type(form.getByLabelText("Amount in dollars"), "20");
  await userEvent.type(form.getByLabelText("Due date"), "2027-01-20");
  await userEvent.click(form.getByRole("button", { name: "Add invoice" }));
  expect(await form.findByText(/was not added/)).toBeTruthy();
  expect(form.getByLabelText<HTMLInputElement>("Company").value).toBe("Globex");
  await userEvent.click(form.getByRole("button", { name: "Add invoice" }));
  expect(onCreate).toHaveBeenLastCalledWith({ company: "Globex", amount: 20, due: "2027-01-20" });
  expect(await screen.findAllByText("INV-8")).toBeTruthy();
});

test("a first period without numbers has no broken numbers", () => {
  const { container } = render(<DashboardOverview ranges={[{ name: "Week", stats: [{ label: "New customers", value: 2, before: 0 }], models: [{ label: "Claude", value: 0 }], labels: ["Mon", "Tue"], revenue: [0, 0], previous: [0, 0] }]} />);
  expect(container.textContent).toContain("New customers");
  expect(container.innerHTML).not.toMatch(/NaN|Infinity|∞/);
});

test("says how much money is still to pay, and follows a payment", async () => {
  render(page({ invoices: [open, { ...open, id: 9, amount: 60, status: "Overdue" }, { ...open, id: 10, status: "Paid" }], onStatusChange: vi.fn().mockResolvedValue(undefined) }));
  expect(screen.getByText("$1,300.00 to pay")).toBeTruthy();
  await choose("Mark as paid");
  expect(screen.getByText("$60.00 to pay")).toBeTruthy();
});

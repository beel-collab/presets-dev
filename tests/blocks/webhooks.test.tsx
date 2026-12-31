import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Webhooks, type WebhookServer } from "@/components/presets/webhooks";
import type { WebhookAddress } from "@/components/presets/webhooks-delivery";

const no = () => Promise.reject(new Error("no"));
const calls: WebhookServer = { add: async () => ({ id: "2", secret: "demo_secret_not_a_real_one_TEST" }), change: async () => {}, remove: async () => {}, sendAgain: async () => ({ code: 200, time: 90, body: "ok" }), test: no };
const address: WebhookAddress = {
  id: "1",
  url: "https://stock.example/hook",
  events: ["order.paid"],
  secret: "demo_secret_not_a_real_one_6FQA",
  deliveries: [{ id: "m1", event: "order.paid", sent: "2 minutes ago", tries: 1, message: { order: 1 }, answer: { code: 500, time: 80, body: "" } }],
};
const usual = { addresses: [address], events: ["order.paid", "order.sent"], calls };
async function add(url: string) {
  await userEvent.click(screen.getByRole("button", { name: "Add address" }));
  await userEvent.type(await screen.findByRole("textbox", { name: "Address" }), url);
  await userEvent.click(screen.getByRole("combobox"));
  await userEvent.click(await screen.findByRole("option", { name: "order.sent" }));
  await userEvent.keyboard("{Escape}");
  await userEvent.click(screen.getAllByRole("button", { name: "Add address" }).at(-1)!);
}

test("adds the address with the events people chose, also next to one that cannot be read", async () => {
  const onAdd = vi.fn(calls.add);
  render(<Webhooks {...usual} addresses={[{ ...address, url: "not an address" }]} calls={{ ...calls, add: onAdd }} />);
  await add("https://shop.example/new");
  await vi.waitFor(() => expect(onAdd).toHaveBeenCalledExactlyOnceWith({ url: "https://shop.example/new", events: ["order.sent"] }));
  expect(await screen.findByText("shop.example/new")).toBeTruthy();
});

test("says when an address was not saved, and keeps what people typed", async () => {
  render(<Webhooks {...usual} calls={{ ...calls, add: no }} />);
  await add("https://shop.example/new");
  expect(await screen.findByText("That didn’t save. Try again.")).toBeTruthy();
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Address" }).value).toBe("https://shop.example/new");
});

test("a pause counts only after the server took it, and the same addresses do not undo it", async () => {
  const change = vi.fn<WebhookServer["change"]>().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
  const { rerender } = render(<Webhooks {...usual} calls={{ ...calls, change }} />);
  await userEvent.click(screen.getByRole("button", { name: "Pause" }));
  expect(await screen.findByText("That didn’t save. Try again.")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Pause" }));
  expect(await screen.findByRole("button", { name: "Start again" })).toBeTruthy();
  expect(change).toHaveBeenLastCalledWith("1", { paused: true });
  rerender(<Webhooks {...usual} addresses={[{ ...address }]} />);
  expect(screen.getByRole("button", { name: "Start again" })).toBeTruthy();
});

test("shows gray shapes without addresses, then opens the one that needs help", () => {
  const { rerender } = render(<Webhooks {...usual} addresses={undefined} />);
  expect(screen.queryByText("No addresses yet")).toBeNull();
  rerender(<Webhooks {...usual} />);
  expect(screen.getByRole("button", { name: /^stock\.example/ }).getAttribute("aria-expanded")).toBe("true");
});

test("opens the delivery from a link, and says why it failed", () => {
  render(<Webhooks {...usual} defaultDelivery="m1" />);
  expect(screen.getByText(/the program there had an error/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Send again" })).toBeTruthy();
});

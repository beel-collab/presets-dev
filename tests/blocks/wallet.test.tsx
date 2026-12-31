import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Wallet } from "@/components/presets/wallet";
import type { PayMethod, WalletEntry } from "@/components/presets/wallet-sums";

const methods: PayMethod[] = [{ id: "bank", name: "Savings", kind: "account", last4: "0921", days: 2, fee: 0 }];
const entries: WalletEntry[] = [{ id: "1", day: "2026-12-21", name: "Corner Books", amount: -1000, status: "done" }];
const usual = { methods, people: [{ id: "owen", name: "Owen Adams" }], opening: 10000, entries, today: "2026-12-23", addHref: "/add" };
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));

async function send(amount: string) {
  await press("Send");
  await userEvent.click(screen.getByRole("button", { name: "Owen Adams" }));
  await userEvent.type(screen.getByLabelText("Amount"), amount);
  await press(/^Send \$/);
}

test("sends what people wrote, and shows it only after the money moved", async () => {
  let finish = () => {};
  const onMove = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<Wallet {...usual} onMove={onMove} />);
  await send("25");
  expect(onMove).toHaveBeenCalledExactlyOnceWith({ action: "send", amount: 2500, fee: 0, method: undefined, person: "owen" });
  expect(screen.queryByText("Owen Adams has your $25.00.")).toBeNull();
  finish();
  expect(await screen.findByText("Owen Adams has your $25.00.")).toBeTruthy();
});

test("a move that failed is said, and the amount stays", async () => {
  render(<Wallet {...usual} onMove={() => { throw new Error("no"); }} />);
  await send("25");
  expect(await screen.findByText(/No money has moved/)).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>("Amount").value).toContain("25");
});

test("a new entry stays when the page gives the same list again, and is not there twice when the list is new", async () => {
  const { rerender } = render(<Wallet {...usual} onMove={async () => "2"} />);
  await send("25");
  await screen.findByText("Owen Adams has your $25.00.");
  rerender(<Wallet {...usual} entries={entries.map((entry) => ({ ...entry }))} onMove={async () => "2"} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);

  const sent: WalletEntry = { id: "3", day: "2026-12-23", name: "Owen Adams", amount: -1000, status: "done" };
  const list = [sent, { ...sent, id: "2", amount: -2500 }, ...entries];
  // The new list is here before the answer.
  const onMove = async () => {
    rerender(<Wallet {...usual} entries={list} onMove={onMove} />);
  };
  rerender(<Wallet {...usual} entries={list.slice(1)} onMove={onMove} />);
  await send("10");
  await screen.findByText("Owen Adams has your $10.00.");
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
});

test("a payout can be stopped only with its real id, and money without a day is not a crash", async () => {
  const onStop = vi.fn(async () => {});
  const pending: WalletEntry[] = [{ id: "7", day: "2026-12-22", name: "Savings", amount: -2000, status: "pending" }, { id: "8", day: "2026-12-22", name: "Savings", amount: 500, status: "pending" }];
  render(<Wallet {...usual} entries={pending} onMove={async () => {}} onStop={onStop} />);
  expect(screen.getByText(/\$5\.00 more/)).toBeTruthy();
  await press("Pay out");
  await userEvent.type(screen.getByLabelText("Amount"), "10");
  await press("Pay out $10.00");
  await screen.findByText("$10.00 is on its way to Savings.");
  expect(screen.queryByRole("button", { name: "Stop $10.00 to Savings" })).toBeNull();
  await press("Stop $20.00 to Savings");
  expect(onStop).toHaveBeenCalledExactlyOnceWith("7");
});

test("without data it shows gray shapes", () => {
  render(<Wallet addHref="/add" today="2026-12-23" onMove={vi.fn()} />);
  expect(screen.getByText("Loading your wallet")).toBeTruthy();
});

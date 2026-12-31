import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Toaster } from "@/components/presets/toast";
import { Trading } from "@/components/presets/trading";
import type { Account, Company, TradingServer } from "@/components/presets/trading-math";

const company: Company = {
  symbol: "ALDR", name: "Alder Rail", about: "Night trains",
  days: [{ at: "2026-12-18T16:00", price: 1000 }, { at: "2026-12-21T16:00", price: 1100 }],
  minutes: [{ at: "2026-12-21T15:50", price: 1090 }, { at: "2026-12-21T16:00", price: 1100 }],
};
const account: Account = { cash: 100000, positions: [], orders: [] };
const works = (): TradingServer => ({ send: vi.fn(async () => ({ status: "filled" as const, price: 1100 })), cancel: vi.fn(async () => {}) });
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));

async function buy() {
  await userEvent.click(screen.getByRole("radio", { name: "Price now" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Shares" }), "3");
  await press("Check order");
  await press("Buy 3 shares");
}

test("an order goes out once, and what was bought shows only after the answer", async () => {
  let finish = (): void => {};
  const send = vi.fn(() => new Promise<{ status: "filled"; price: number }>((resolve) => (finish = () => resolve({ status: "filled", price: 1100 }))));
  render(<Trading company="Own Boats" companies={[company]} account={account} server={{ ...works(), send }} />);
  await buy();
  expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ symbol: "ALDR", side: "buy", shares: 3 }), 1100);
  expect(screen.queryByText("Bought 3 Alder Rail")).toBeNull();
  finish();
  expect(await screen.findByText("Bought 3 Alder Rail")).toBeTruthy();
});

test("without an answer, the same order goes out again", async () => {
  const send = vi.fn(works().send).mockImplementationOnce(() => { throw new Error("no"); });
  render(<Trading company="Own Boats" companies={[company]} account={account} server={{ ...works(), send }} />);
  await buy();
  expect(await screen.findByText(/We got no answer/)).toBeTruthy();
  await press("Send again");
  expect(await screen.findByText("Bought 3 Alder Rail")).toBeTruthy();
  expect(send.mock.calls[1]).toEqual(send.mock.calls[0]);
});

test("following goes back when it was not saved", async () => {
  render(<><Trading company="Own Boats" companies={[company]} account={account} server={works()} onWatchedChange={() => { throw new Error("no"); }} /><Toaster /></>);
  await press("Follow Alder Rail");
  expect((await screen.findAllByText("You do not follow Alder Rail yet")).length).toBeGreaterThan(0);
  expect(screen.getByRole("button", { name: "Follow Alder Rail" })).toBeTruthy();
});

test("does not break without old prices, or with something that is not in the companies", () => {
  const more: Account = { cash: 0, positions: [{ symbol: "GONE", shares: 2, cost: 3000 }], orders: [{ id: "1", symbol: "GONE", side: "sell", shares: 1, limit: 2000 }] };
  render(<Trading company="Own Boats" companies={[{ ...company, days: [], minutes: [] }]} account={more} prices={{ ALDR: 500 }} server={works()} />);
  expect(screen.getByText(/2 shares, paid \$15.00 each/)).toBeTruthy();
  expect(screen.queryByText(/Sample prices/)).toBeNull();
});

test("without data it shows gray shapes", () => {
  render(<Trading company="Own Boats" server={works()} />);
  expect(screen.getByText("Loading the prices")).toBeTruthy();
});

test("a new order can start with a number of shares, and the cost is there right away", async () => {
  render(<Trading company="Own Boats" companies={[company]} account={account} server={works()} defaultShares={4} />);
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Shares" }).value).toBe("4");
  await userEvent.click(screen.getByRole("radio", { name: "Price now" }));
  expect(screen.getByText("$45.00")).toBeTruthy();
});

test("beside the order people see what they own and where the price stands", () => {
  const owner: Account = { ...account, positions: [{ symbol: "ALDR", shares: 2, cost: 2000 }] };
  render(<Trading company="Own Boats" companies={[company]} account={owner} server={works()} prices={{ ALDR: 1200 }} />);
  const facts = screen.getByRole("region", { name: "Your shares and the price of Alder Rail" });
  expect(facts.textContent).toContain("You own2 shares");
  expect(facts.textContent).toContain("Worth now$24.00");
  expect(facts.textContent).toContain("TodayLow$10.90High$12.00");
  expect(facts.textContent).toContain("This yearLow$10.00High$12.00");
});

test("people switch between the line and candles, and a candle reads out all its prices", async () => {
  const minutes = [
    { at: "2026-12-21T15:50", price: 1090, open: 1080, high: 1110, low: 1070, volume: 500 },
    { at: "2026-12-21T16:00", price: 1100, open: 1090, high: 1105, low: 1085, volume: 700 },
  ];
  render(<Trading company="Own Boats" companies={[{ ...company, minutes }]} account={account} server={works()} prices={{ ALDR: 1120 }} />);
  const chart = screen.getByRole("slider", { name: "Price of Alder Rail" });
  expect(chart.getAttribute("aria-valuetext")).toBe("Mon, Dec 21, 4:00 PM, $11.20");
  await userEvent.click(screen.getByRole("radio", { name: "Candles" }));
  // The newer price made the last candle longer.
  expect(chart.getAttribute("aria-valuetext")).toBe("Mon, Dec 21, 4:00 PM, $11.20, open $10.90, high $11.20, low $10.85");
  expect(screen.getByText("Volume").nextElementSibling?.textContent).toBe("1.2K");
  expect(screen.getByRole("slider", { name: "Price of the order" })).toBeTruthy();
});

test("without open, high and low there is only the line", () => {
  render(<Trading company="Own Boats" companies={[company]} account={account} server={works()} defaultLook="candles" />);
  expect(screen.queryByRole("radiogroup", { name: "Chart" })).toBeNull();
});

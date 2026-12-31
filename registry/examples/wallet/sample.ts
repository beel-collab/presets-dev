import type { PayMethod, WalletEntry } from "@/components/presets/wallet-sums";

// Sample content: a wallet for work and for friends. Amounts are in cents.
export const methods: PayMethod[] = [
  { id: "savings", name: "Savings account", kind: "account", last4: "0921", days: 3, fee: 0 },
  { id: "travel", name: "Travel card", kind: "card", last4: "7702", days: 0, fee: 150 },
  { id: "everyday", name: "Everyday card", kind: "card", last4: "4417", days: 0, fee: 150 },
];
export const people = [
  { id: "owen", name: "Owen Adams" },
  { id: "paige", name: "Paige Nash" },
  { id: "sam", name: "Sam Ortiz" },
];
/** What was in the wallet before the first entry. */
export const opening = 41250;
export const entries: WalletEntry[] = [
  { id: "9", day: "2026-12-23", name: "Savings account", amount: 25000, status: "pending", by: "2026-12-28" },
  { id: "8", day: "2026-12-22", name: "Savings account", amount: -6000, status: "pending", by: "2026-12-28" },
  { id: "7", day: "2026-12-23", name: "Keyboard store", note: "New keycaps", amount: -2350, status: "done" },
  { id: "6", day: "2026-12-22", name: "Airport train", note: "Two tickets", amount: -640, status: "done" },
  { id: "5", day: "2026-12-22", name: "Tomas Berg", note: "Not accepted, so it came back", amount: -4500, status: "back" },
  { id: "4", day: "2026-12-21", name: "Everyday card", note: "Added", amount: 20000, status: "done" },
  { id: "3", day: "2026-12-21", name: "Owen Adams", note: "Conference dinner", amount: -6400, status: "done" },
  { id: "2", day: "2026-12-18", name: "Paige Nash", note: "Half of the hotel", amount: 32000, status: "done" },
  { id: "1", day: "2026-12-18", name: "Print shop", note: "Name cards", amount: -1840, status: "done" },
];

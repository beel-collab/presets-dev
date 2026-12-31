"use client";

import { Wallet } from "@/components/presets/wallet";
import { entries, methods, opening, people } from "./sample";

// Stands in for your server. It gives each move an id, takes a moment and always works.
let count = 9;
async function move() {
  await new Promise((resolve) => setTimeout(resolve, 900));
  count += 1;
  return String(count);
}

const stop = () => new Promise((resolve) => setTimeout(resolve, 700));

export default function WalletBasic() {
  return <Wallet addHref="#add-card" methods={methods} people={people} opening={opening} entries={entries} today="2026-12-23" onMove={move} onStop={stop} />;
}

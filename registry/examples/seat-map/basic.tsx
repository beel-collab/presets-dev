"use client";

import { SeatMap } from "@/components/presets/seat-map";
import { show } from "./sample";

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

// Stands in for your server. It keeps the seats for eight minutes and always works.
async function hold() {
  await wait(700);
  return { id: "h-2048", until: Date.now() + 8 * 60_000 };
}

export default function SeatMapBasic() {
  return <SeatMap event={show} onHold={hold} onRelease={() => wait(300)} checkoutHref={(id) => `#checkout-${id}`} />;
}

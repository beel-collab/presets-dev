"use client";

import { SeatManager } from "@/components/presets/seat-manager";
import { bill, people } from "./sample";

// Stands in for your server. It takes a moment and always works.
const wait = () => new Promise((resolve) => setTimeout(resolve, 700));

export default function SeatManagerBasic() {
  return <SeatManager billingHref="#billing" people={people} seats={8} bill={bill} today="2026-12-23" card="4417" onChangeSeats={wait} onMoveSeat={wait} />;
}

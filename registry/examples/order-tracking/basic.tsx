"use client";

import { OrderTracking, type TrackedOrder } from "@/components/presets/order-tracking";

// Sample content: a shop for desks and screens.
const order: TrackedOrder = {
  number: "2218",
  items: [
    { name: "Mechanical keyboard, black", count: 1, price: 14900 },
    { name: "USB-C cable, 2 m", count: 2, price: 1290 },
  ],
  delivery: 690,
  promised: "2026-12-27",
  expected: "2026-12-29",
  hours: ["13:00", "16:00"],
  stops: [
    { name: "Packed", at: "2026-12-23T16:05" },
    { name: "Picked up", place: "Hamburg", at: "2026-12-24T09:20" },
    { name: "Sorted", place: "Kassel", at: "2026-12-26T18:40" },
    { name: "On the van" },
    { name: "At your door" },
  ],
  reason: "Snow closed the road south of Kassel.",
  replacementOn: "2026-12-30",
  refundOn: "2027-01-02",
  refundNote: "It takes 3 to 5 days, to the card you paid with.",
  returnNote: "If the first parcel still comes, keep it closed and we collect it.",
  parcel: "0034 0434 1610 9421",
  parcelHref: "#carrier",
  place: "At the door",
  places: ["At the door", "With a neighbor", "Pick-up shop, 2 Mill Lane"],
};

// Stands in for your server. It takes a moment and always works.
const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

export default function OrderTrackingBasic() {
  return <OrderTracking order={order} onSolve={wait} onPlaceChange={wait} />;
}

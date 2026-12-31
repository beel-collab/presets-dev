"use client";

import { OrderSummary, type PlacedOrder } from "@/components/presets/order-summary";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { photos } from "@/registry/examples/product-page/photos";

// Sample content: a shop for things on and around a desk. Prices are in cents, with tax.
const order: PlacedOrder = {
  number: "1047",
  day: "2026-12-23",
  email: "lena@presets.example",
  items: [
    { id: "lamp", name: "Task lamp", detail: "White, 60 cm", price: 8900, count: 1, src: photos.deskLamp(168, 168) },
    { id: "cup", name: "Espresso cup", detail: "Sand", price: 1800, count: 4, src: photos.cupSand(168, 168) },
    { id: "clock", name: "Wall clock", detail: "30 cm", price: 6900, count: 1, src: photos.clock(168, 168) },
  ],
  code: "WINTER10",
  percent: 10,
  delivery: { name: "Delivery", price: 1490, from: "2026-12-29", to: "2026-12-30" },
  address: { name: "Lena Hoff", street: "14 Mill Lane", city: "Portland", zip: "OR 97204", country: "United States" },
  card: "4417",
};

// Stands in for your server. It takes a moment and always works.
const wait = () => new Promise((resolve) => setTimeout(resolve, 900));

export default function OrderSummaryBasic() {
  return (
    <OrderSummary
      company="Presets"
      logo={<PresetsLogo />}
      order={order}
      changeSeconds={1800}
      taxRate={825}
      onCancel={wait}
      onAddress={wait}
      trackHref="#track"
      lateNote="We are packing it now. You can send everything back for 30 days."
      refundNote="It is on your card within 5 days."
    />
  );
}

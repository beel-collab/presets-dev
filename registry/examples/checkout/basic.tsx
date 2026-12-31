"use client";

import { Checkout } from "@/components/presets/checkout";
import { checkCode, deliveries, items, placeOrder, saveCard } from "./sample";

export default function CheckoutBasic() {
  return <Checkout shopHref="#shop" items={items} deliveries={deliveries} taxRate={825} onSaveCard={saveCard} onOrder={placeOrder} onCheckCode={checkCode} />;
}

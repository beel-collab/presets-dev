"use client";

import { useState } from "react";
import { AddToCart, CartButton } from "@/components/presets/add-to-cart";
import { photos } from "@/registry/examples/product-page/photos";

// Stands in for your server. Somebody else was faster.
async function add() {
  await new Promise((done) => setTimeout(done, 900));
  throw new Error("Somebody just took the last one. There are new ones on Thursday.");
}

export default function AddToCartSoldOut() {
  const [count, setCount] = useState(2);

  return (
    <div data-product="" className="flex w-full max-w-md gap-4 rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-3 text-sm">
      <img src={photos.deskLamp(320, 400)} alt="A desk lamp with a white shade and a long black arm" className="w-28 rounded-lg bg-muted object-cover sm:w-36" />
      <div className="flex min-w-0 flex-1 flex-col py-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-medium">Desk lamp</h3>
            <p className="text-muted-foreground tabular-nums">$159.00</p>
          </div>
          <CartButton count={count} />
        </div>
        <p className="mt-2 mb-5 text-muted-foreground">Only one left. The arm reaches 80 cm across the desk.</p>
        <AddToCart
          name="Desk lamp"
          className="mt-auto"
          onAdd={async () => {
            setCount((now) => now + 1);
            try {
              await add();
            } catch (error) {
              setCount((now) => now - 1);
              throw error;
            }
          }}
          onUndo={() => setCount((now) => now - 1)}
        />
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { AddToCart, CartButton } from "@/components/presets/add-to-cart";
import { photos } from "@/registry/examples/product-page/photos";

const products = [
  { name: "Egg lamp", size: "Black, 28 cm high", price: "$129.00", alt: "A lamp with a glowing egg of glass on a black foot", photo: photos.eggLamp(480, 400) },
  { name: "Oak wall clock", size: "30 cm wide, no ticking", price: "$69.00", alt: "A round clock of light wood on a wall in the sun", photo: photos.clock(480, 400) },
  { name: "Table lamp", size: "White, 42 cm high", price: "$149.00", alt: "A table lamp with a white fluted shade on a dark wooden table", photo: photos.flutedLamp(480, 400) },
];

export default function AddToCartBasic() {
  const [cart, setCart] = useState(["Egg lamp"]);

  return (
    <section aria-label="Shop" className="w-full max-w-3xl rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-4 sm:p-4">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold tracking-tight">For your desk at home</h3>
          <p className="text-sm text-muted-foreground">Free delivery from $100</p>
        </div>
        <CartButton count={cart.length} />
      </header>
      <ul className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-x-5 gap-y-10">
        {products.map(({ name, size, price, alt, photo }) => (
          <li key={name} data-product="" className="text-sm">
            <img src={photo} alt={alt} className="aspect-6/5 w-full rounded-xl bg-muted object-cover" />
            <div className="mt-3 flex justify-between gap-3 font-medium">
              <p>{name}</p>
              <p className="tabular-nums">{price}</p>
            </div>
            <p className="text-muted-foreground">{size}</p>
            <AddToCart
              name={name}
              className="mt-3"
              onAdd={() => setCart((now) => [...now, name])}
              onUndo={() => setCart((now) => now.toSpliced(now.lastIndexOf(name), 1))}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

import type { SidebarLink } from "@/components/presets/sidebar";
import { fitVariants, type Product, type ProductOption } from "@/components/presets/products-stock";
import type { ProductServer } from "@/components/presets/products-state";
import { photos } from "@/registry/examples/product-page/photos";

/** The stock is one number for each variant, in the order of the options: Black S, Black M, ... Sand S, Sand M. */
function make(id: number, name: string, pictures: (keyof typeof photos)[], price: number, options: ProductOption[], stock: number[], more: Partial<Product> = {}): Product {
  const variants = fitVariants(options, []).map((variant, index) => ({ ...variant, stock: stock[index] ?? 0 }));
  const added = new Date(Date.UTC(2026, 0, id * 21)).toISOString().slice(0, 10);
  return { id: String(id), name, about: "", photos: pictures.map((picture) => photos[picture](900, 900)), price, options, variants, lowAt: 5, isShown: true, added, ...more };
}
const colors = (...values: string[]) => ({ name: "Color", values });
const sizes = (...values: string[]) => ({ name: "Size", values });

// Sample content: a shop with things for the office, and for a desk at home.
export const products: Product[] = [
  make(9, "Stoneware tumbler", ["tumblerMoss", "tumblerRust"], 2800, [colors("Moss", "Rust"), sizes("250 ml", "350 ml", "500 ml")], [9, 2, 0, 6, 11, 4], {
    about: "Heavy enough to stay put next to a laptop. Safe in the dishwasher.",
  }),
  make(4, "Espresso cup", ["cupSand", "cupChalk"], 1800, [colors("Sand", "Chalk")], [31, 18], { about: "Holds a double espresso and keeps it warm. No handle, so it stacks." }),
  make(6, "Globe lamp", ["eggLamp"], 12900, [], [3], { about: "Soft light for video calls. Turn the globe to point it at you or at the wall.", lowAt: 8 }),
  make(2, "Task lamp", ["deskLamp"], 8900, [colors("White", "Black"), sizes("60 cm", "80 cm")], [48, 36, 52, 0], { about: "Light for late reviews. The arm folds flat and stays where you put it." }),
  make(7, "Meeting chair", ["spindleChair"], 21800, [colors("Honey", "Black", "White")], [17, 21, 13], { about: "A light chair for small meeting rooms. The back gives a little when you lean on it." }),
  make(3, "Plant pot", ["pots"], 1400, [sizes("12 cm", "16 cm", "22 cm")], [30, 24, 18], { about: "For the plant beside your screen. With a hole and a plate." }),
  make(12, "Desk chair", ["diningChair"], 24500, [], [11], { about: "A straight chair for a desk at home, with a seat you can take off and wash." }),
  make(8, "Back cushion", ["cushion"], 6400, [colors("Rose", "Fog", "Moss", "Oat")], [33, 5, 28, 19]),
  make(5, "Step stool", ["stool"], 7900, [colors("Black", "Oak")], [16, 22]),
  make(11, "Table lamp", ["flutedLamp"], 15900, [colors("White", "Black")], [0, 0], { about: "Comes back in March." }),
  make(1, "Desk vase", ["budVase"], 2400, [], [26]),
  make(10, "Storage basket", ["basket"], 3600, [sizes("30 cm", "40 cm", "50 cm")], [34, 29, 12]),
  make(13, "Wall clock", ["clock"], 6900, [], [20], { isShown: false, about: "New for spring. Photos of the back are missing." }),
];
// The larger ones cost more.
const more: Record<string, number> = { "350 ml": 3200, "500 ml": 3600, "80 cm": 10900, "16 cm": 1900, "22 cm": 2900, "40 cm": 4800, "50 cm": 5900 };
for (const product of products) for (const variant of product.variants) for (const value of variant.values) if (more[value]) variant.price = more[value];

const wait = (time: number) => new Promise<void>((resolve) => setTimeout(resolve, time));

// Stands in for your server. It takes a moment and always works.
export const server: ProductServer = {
  save: () => wait(400),
  remove: () => wait(400),
  async upload(file) {
    await wait(900);
    // The picture stays in this browser.
    return URL.createObjectURL(file);
  },
};

export const links: SidebarLink[] = [
  { label: "Overview", href: "#overview", icon: "M4 4h7v9H4zM15 4h5v5h-5zM15 13h5v7h-5zM4 17h7v3H4z" },
  { label: "Customers", href: "#customers", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c2 .8 3 2.5 3 5" },
  { label: "Invoices", href: "#invoices", icon: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" },
  { label: "Products", href: "#products", icon: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" },
  { label: "Settings", href: "#settings", icon: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" },
];

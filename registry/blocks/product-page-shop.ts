import type { OrderItem } from "@/components/presets/checkout-sums";
import type { Photo } from "@/components/presets/photo-viewer";

export interface ShopColor {
  id: string;
  name: string;
  /** Any CSS color, for the dot. It belongs to the thing, not to the design. */
  dot: string;
  /** The simple color people look for, such as "Blue" for navy. */
  family: string;
  photos: Photo[];
}

export interface ShopProduct {
  id: string;
  name: string;
  /** Such as "Knitwear". */
  kind: string;
  about: string;
  /** For one, with tax, in the smallest unit, such as cents. */
  price: number;
  /** The price before the sale. */
  was?: number;
  rating: number;
  reviews: number;
  /** When it came into the shop, such as "2026-12-01". */
  added: string;
  colors: ShopColor[];
  /** From small to large. Only one means there is nothing to choose. */
  sizes: string[];
  /** What each size measures, such as { Small: "20 cm" }. It stands on the button of the size. */
  sizeNotes?: Record<string, string>;
  /** How many you have: stock.navy.M is 4. What is missing is sold out. */
  stock: Record<string, Record<string, number>>;
  /** Who wears it in the pictures, and how it falls. */
  fit?: string;
  material: string[];
}

/** How you deliver, in words for people. Work out the days from today. */
export interface ShopDelivery {
  /** Such as "December 30 to January 2". */
  days: string;
  /** Such as "$5.90" or "Free". */
  price: string;
  /** A sentence, when people can pick it up. */
  pickUp?: string;
  /** Such as "Free to send back". */
  returnTitle: string;
  /** Such as "Within 30 days". */
  returnDays: string;
  /** One or two sentences about sending things back. */
  returns: string;
}

/** For each size, from and to of the chest, the waist and the hips, in centimeters. */
export type Measures = Record<string, [chest: [number, number], waist: [number, number], hips: [number, number]]>;

export const leftOf = (product: ShopProduct, color: string, size: string) => product.stock[color]?.[size] ?? 0;

export const isColorSoldOut = (product: ShopProduct, color: string) => product.sizes.every((size) => leftOf(product, color, size) === 0);

export const isSoldOut = (product: ShopProduct) => product.colors.every(({ id }) => isColorSoldOut(product, id));

/** How much the price is down, in whole percent. */
export const salePercent = ({ price, was }: ShopProduct) => (was && was > price ? Math.round((1 - price / was) * 100) : 0);

/** One line of the cart, in the shape that the checkout takes. */
export function toOrderItem(product: ShopProduct, color: ShopColor, size: string, count: number): OrderItem {
  return {
    id: `${product.id}/${color.id}/${size}`,
    name: product.name,
    detail: product.sizes.length > 1 ? `${color.name}, ${size}` : color.name,
    price: product.price,
    count,
    most: leftOf(product, color.id, size),
    src: color.photos[0]?.preview ?? color.photos[0]?.src,
  };
}

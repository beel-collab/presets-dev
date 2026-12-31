import { isSoldOut, leftOf, type ShopProduct } from "@/components/presets/product-page-shop";

export interface ListFilters {
  sizes: string[];
  /** Simple colors, such as "Blue". */
  colors: string[];
  /** From and to, in the smallest unit, such as cents. Both count. */
  price?: [number, number];
}

export const noFilters: ListFilters = { sizes: [], colors: [] };

/** The first color that fits: the right color, and there in one of the sizes. */
export function findColor(product: ShopProduct, { sizes, colors }: ListFilters) {
  const right = product.colors.filter(({ family }) => !colors.length || colors.includes(family));
  const isThere = (id: string) => (sizes.length ? sizes : product.sizes).some((size) => leftOf(product, id, size) > 0);
  return right.find(({ id }) => isThere(id)) ?? (sizes.length ? undefined : right[0]);
}

export function matches(product: ShopProduct, filters: ListFilters) {
  const { price } = filters;
  return (!price || (product.price >= price[0] && product.price <= price[1])) && findColor(product, filters) !== undefined;
}

export const countMatches = (products: ShopProduct[], filters: ListFilters) => products.filter((product) => matches(product, filters)).length;

const compare = {
  new: (a: ShopProduct, b: ShopProduct) => b.added.localeCompare(a.added),
  rating: (a: ShopProduct, b: ShopProduct) => b.rating - a.rating || b.reviews - a.reviews,
  low: (a: ShopProduct, b: ShopProduct) => a.price - b.price,
  high: (a: ShopProduct, b: ShopProduct) => b.price - a.price,
};
export type Sort = keyof typeof compare;

/** What nobody can buy now always comes last. */
export const sortProducts = (products: ShopProduct[], sort: Sort) => [...products].sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)) || compare[sort](a, b) || a.name.localeCompare(b.name));

/** The ends of the price slider and its steps, as round numbers, in the smallest unit. */
export function priceRange(products: ShopProduct[], unit: number) {
  const prices = products.map(({ price }) => price / unit);
  const [low, high] = [Math.min(...prices), Math.max(...prices)];
  const step = 10 ** Math.max(Math.floor(Math.log10(Math.max(high - low, 1))) - 1, 0);
  return { low: Math.floor(low / step) * step * unit, high: Math.ceil(high / step) * step * unit, step: step * unit };
}

/** Sizes in the order of the products, each one once. */
export const allSizes = (products: ShopProduct[]) => [...new Set(products.toSorted((a, b) => b.sizes.length - a.sizes.length).flatMap(({ sizes }) => sizes))];

export function allColors(products: ShopProduct[]) {
  const dots = new Map<string, string>();
  for (const { family, dot } of products.flatMap(({ colors }) => colors)) if (!dots.has(family)) dots.set(family, dot);
  return [...dots].map(([name, dot]) => ({ name, dot })).sort((a, b) => a.name.localeCompare(b.name));
}

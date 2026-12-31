export const locale = "en-US";
/** The money of your shop. The language is above. */
export const currency = "USD";

export interface ProductOption {
  /** Such as "Color" or "Size". */
  name: string;
  values: string[];
}

export interface Variant {
  /** One value for each option, in the same order. Empty when the product has no options. */
  values: string[];
  stock: number;
  /** Only when it costs something else than the product, in the smallest unit, such as cents. */
  price?: number;
}

export interface Product {
  id: string;
  name: string;
  about: string;
  /** Addresses of the pictures. The first one is the cover. */
  photos: string[];
  /** In the smallest unit, such as cents. */
  price: number | null;
  /** None, one or two. */
  options: ProductOption[];
  /** One for each combination of the options. */
  variants: Variant[];
  /** This many or fewer is low. */
  lowAt: number;
  /** People can see and buy it. */
  isShown: boolean;
  /** Year, month and day, such as "2026-12-21". */
  added: string;
}

export type Level = "out" | "low" | "enough";
export const levelOf = (stock: number, lowAt: number): Level => (stock <= 0 ? "out" : stock <= lowAt ? "low" : "enough");

export function countStock({ variants, lowAt }: Pick<Product, "variants" | "lowAt">) {
  const count = { total: 0, out: 0, low: 0, enough: 0 };
  for (const { stock } of variants) {
    count.total += stock;
    count[levelOf(stock, lowAt)]++;
  }
  return count;
}

const isSame = (a: string[], b: string[]) => a.length === b.length && a.every((value, index) => value === b[index]);
export const findVariant = (variants: Variant[], values: string[]) => variants.find((variant) => isSame(variant.values, values));

const without = (values: string[], index: number) => values.filter((_, at) => at !== index);

/** One variant for each combination. Those that were there keep their stock and price, new ones start with none. */
export function fitVariants(options: ProductOption[], variants: Variant[]): Variant[] {
  const real = realOptions(options);
  const combinations = real.reduce<string[][]>((all, { values }) => all.flatMap((start) => values.map((value) => [...start, value])), [[]]);
  return combinations.map((values) => {
    const same = findVariant(variants, values);
    if (same) return same;
    // With a new option, what is there already belongs to its first value.
    const before = variants.find((variant) => real.some((option, index) => option.values[0] === values[index] && isSame(variant.values, without(values, index))));
    // Without an option, its parts are added up.
    const parts = variants.filter((variant) => variant.values.length === values.length + 1 && variant.values.some((_, index) => isSame(without(variant.values, index), values)));
    return { values, stock: before?.stock ?? parts.reduce((sum, { stock }) => sum + stock, 0), price: (before ?? parts[0])?.price };
  });
}

/** While people type a new option, it has no values yet and does not count. */
export const realOptions = (options: ProductOption[]) => options.filter(({ values }) => values.length > 0);

/** Reads what people type in a stock field: 12 sets it, +12 adds, -3 takes away. Below zero is not possible. */
export function readStock(text: string, now: number) {
  const found = text.replace(/[\s,.]/g, "").match(/^([+\-−]?)(\d{1,6})$/);
  if (!found) return undefined;
  const number = Number(found[2]);
  return Math.max(found[1] === "+" ? now + number : found[1] ? now - number : number, 0);
}

/** From the cheapest to the dearest variant. Both are the same when there is one price. */
export function priceRange({ price, variants }: Pick<Product, "price" | "variants">): [number, number] {
  const all = variants.map((variant) => variant.price ?? price ?? 0);
  return all.length ? [Math.min(...all), Math.max(...all)] : [price ?? 0, price ?? 0];
}

export type PriceChange = { type: "percent" | "amount"; by: number };

/** In whole cents, never below zero. `by` is in percent, or in the smallest unit. */
export function changePrice(price: number, { type, by }: PriceChange) {
  return Math.max(type === "percent" ? Math.round((price * (100 * 100 + Math.round(by * 100))) / (100 * 100)) : price + by, 0);
}

export function withPrice(product: Product, change: PriceChange): Pick<Product, "price" | "variants"> {
  return {
    price: product.price === null ? null : changePrice(product.price, change),
    variants: product.variants.map((variant) => (variant.price === undefined ? variant : { ...variant, price: changePrice(variant.price, change) })),
  };
}

/** The names of the parts that people changed, such as ["Price", "Stock"]. */
export function findChanges(before: Product | undefined, after: Product) {
  const parts: [string, (product: Product) => unknown][] = [
    ["Name", ({ name }) => name],
    ["Text", ({ about }) => about],
    ["Photos", ({ photos }) => photos],
    ["Price", ({ price, variants }) => [price, variants.filter((variant) => variant.price !== undefined).map((variant) => [variant.values, variant.price])]],
    ["Options", ({ options }) => options],
    ["Stock", ({ variants, lowAt }) => [lowAt, variants.map(({ stock }) => stock)]],
    ["Shop", ({ isShown }) => isShown],
  ];
  return parts.filter(([, read]) => !before || JSON.stringify(read(before)) !== JSON.stringify(read(after))).map(([name]) => name);
}

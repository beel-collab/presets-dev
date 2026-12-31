"use client";

import { ProductList } from "@/components/presets/product-list";
import { shop } from "@/registry/examples/product-page/sample";

export default function ProductListBasic() {
  return <ProductList products={shop} title="For your home" hrefOf={(product, color) => `#product/${product.id}/${color}`} />;
}

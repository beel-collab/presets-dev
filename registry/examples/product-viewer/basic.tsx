"use client";

import { useState } from "react";
import { buttonVariants } from "@/components/presets/button-variants";
import { ProductViewer } from "@/components/presets/product-viewer";
import { cn } from "@/lib/utils";
import { parts, product } from "./sample";

export default function ProductViewerBasic() {
  const [color, setColor] = useState(product.colors[0]);
  return (
    <ProductViewer
      product={product}
      parts={parts}
      onColorChange={(id) => setColor(product.colors.find((one) => one.id === id) ?? color)}
      action={
        <a href={`#buy-${color.id}`} className={cn(buttonVariants({ size: "lg" }), "h-auto min-h-11 max-w-full py-2 text-center whitespace-normal @3xl:px-7")}>
          Choose {color.name}
        </a>
      }
    />
  );
}

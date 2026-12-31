"use client";

import { Products } from "@/components/presets/products";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { links, products, server } from "./sample";

// Sample content.
const user = { name: "Lena Hoff", email: "lena@presets.example" };

// Stands in for your server.
const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

export default function ProductsBasic() {
  return <Products products={products} server={server} company="Presets" logo={<PresetsLogo />} links={links} current="#products" user={user} onSignOut={wait} />;
}

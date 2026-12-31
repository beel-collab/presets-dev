import type { ComponentDocs } from "./types";

export const productPage: ComponentDocs = {
  name: "product-page",
  whenToUse: ["The page of one thing that people can buy, with colors, sizes or both.", "Things with only one size and one color too. Those choices go away by themselves."],
  whenNotToUse: ["Many products to look through. Use product list.", "Paying. Use checkout.", "The people who run the shop and change prices and stock. Use the products screen.", "Plans of a subscription. Use pricing."],
  examples: [
    {
      title: "Product page",
      description: "Press a picture to see it large. Change the color, and try to add it without a size.",
      file: "examples/product-page/basic.tsx",
    },
  ],
  parts: [
    {
      name: "ProductPage",
      props: [
        { name: "product", type: "ShopProduct", description: "Leave it out while you load. The name, prices, colors with their pictures, sizes, and how many there are of each. With sizeNotes, each size says what it measures. The type is in product-page-shop.ts." },
        { name: "delivery", type: "ShopDelivery", description: "When it arrives, what that costs, and how to send it back, in words. pickUp is optional." },
        { name: "measures", type: "Measures", description: "Chest, waist and hips of each size in centimeters, for the size guide. Without it, there is no size guide." },
        { name: "defaultColor", type: "string", default: "the first color that is not sold out", description: "The id of the color it starts with." },
        { name: "onAdd", type: "(item: OrderItem) => Promise<AddAnswer>", description: "Puts it in the cart. Give back { inCart } with how many of it are in there now, or { left } when there are not enough. Throw an error when it did not work." },
        { name: "checkoutHref", type: "string", description: "Where people go to pay." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money and numbers." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when product is missing." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the pictures, the color, the size guide, the size, the number and the button." },
    { keys: "Arrow keys", action: "In the colors and sizes: choose another one. Sold-out sizes are skipped. In the number: one more or one less." },
    { keys: "Enter or Space", action: "On a picture: opens it large." },
  ],
  accessibility: [
    "Sold-out sizes have a line through them and a dashed edge, a sentence below names them, and screen readers say “sold out”.",
    "Without a size, the button moves the focus to the first size that is there, and the message is read out.",
    "When a new color does not have the chosen size, the message says so.",
    "What went into the cart is read out, and the focus stays on the button.",
    "The old price and the new price are named for screen readers, not only crossed out.",
  ],
  aiNotes: [
    "onAdd has to put it in the cart on your server. The page says so only after it is done. It gets an OrderItem, the same shape that Checkout takes as items, so a list of them can go straight into the checkout.",
    "The stock comes from product.stock and is not checked again while people look. Check it in onAdd on your server, and answer { left } when there are not enough.",
    "Never trust the price from the browser. On your server, look it up again from the id. The id of an item is product/color/size.",
    "Another product, with another id, starts fresh. New numbers for the same product keep the color and size people chose.",
    "The pictures are the addresses in photos of each color, 4 wide and 5 high. preview can be a small version. Use the shop's own pictures.",
    "Work out the days in delivery from today, on your server. The size guide is for clothes: it only shows sizes that are in measures. Leave measures out for shoes and things with one size.",
    "The name is the h1 of the page. The address does not change with the color: do that yourself if people should share a link to a color, and read it back into defaultColor. The reviews are only a number, there is no list of them.",
  ],
  related: ["product-list", "photo-viewer", "checkout", "order-tracking", "product-viewer"],
};

import type { ComponentDocs } from "./types";

export const productList: ComponentDocs = {
  name: "product-list",
  whenToUse: ["The page of a shop, or of one kind of thing in it, where people look around.", "Up to a few hundred products that the page can hold at once."],
  whenNotToUse: ["One product with all its details. Use product page.", "The people who run the shop. Use the products screen.", "Rows with many columns to compare. Use data grid."],
  examples: [
    {
      title: "Product list",
      description: "Choose Blue, and every card turns blue. Press the dots on a card, or choose so much that nothing is left.",
      file: "examples/product-list/basic.tsx",
    },
  ],
  parts: [
    {
      name: "ProductList",
      props: [
        { name: "products", type: "ShopProduct[]", description: "Leave it out while you load. What you sell. The same type as in product page, from product-page-shop.ts." },
        { name: "title", type: "string", default: '"Products"', description: "The h1 of the page." },
        { name: "hrefOf", type: "(product: ShopProduct, color: string) => string", description: "The address of a product. The color is the one that shows on its card." },
        { name: "pageSize", type: "number", default: "12", description: "How many show at first, and how many more with each press." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money and numbers." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when products is missing." },
        { name: "onRetry", type: "() => void", description: "Shows that the products did not load, with a button that calls this." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the order, the filters, the filters in use, then each card: its colors and its link." },
    { keys: "Arrow keys", action: "In the sizes: move to another one. In the price: change it. In the dots of a card: show another color." },
    { keys: "Space", action: "In the sizes and colors of the filters: turns one on or off." },
  ],
  accessibility: [
    "The number of products is read out each time it changes.",
    "When a filter in use is removed, the focus goes to the next one, or to the title when it was the last.",
    "After “Show more” the focus is on the first new product.",
    "Sold out and sale are written on the card, and the old price is named for screen readers.",
    "Each dot has the name of its color. All dots of a card are one stop for the Tab key.",
  ],
  aiNotes: [
    "All filtering happens in the browser, with all products in the products prop. With more than a few hundred, filter and count on your server, and pass only what fits.",
    "The filters are not in the address, so they are gone after a reload or the back button. Keep filters and sort in the address if people should share a link or come back to the same place.",
    "Point hrefOf to your page with ProductPage, and pass the color on as defaultColor.",
    "A size only finds what is there: size M with Blue shows things that have a blue one in M. That comes from product.stock, so keep it fresh. What is sold out in every color is always last.",
    "The filter colors come from color.family, such as Blue for navy and sky. Use the same few words for all products, or the list of colors gets long.",
    "The sizes, colors and prices in the filters come from your products. Letters and numbers for sizes end up in one list, so give clothes and shoes their own page.",
    "The cards show the first two pictures of a color, 4 wide and 5 high. Use the shop's own pictures. There is no cart here: people add things on the product page.",
  ],
  related: ["product-page", "checkout", "products", "filter-bar", "layout-switch"],
};

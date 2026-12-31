import type { ComponentDocs } from "./types";

export const products: ComponentDocs = {
  name: "products",
  whenToUse: ["The page where a shop keeps what it sells, when people come back every day to count stock, change prices and add things."],
  whenNotToUse: [
    "The page that customers see. This one is for the people who run the shop.",
    "A long list of other things with actions for many at once, such as orders. Use bulk actions.",
  ],
  examples: [{ title: "Products", file: "examples/products/basic.tsx" }],
  parts: [
    {
      name: "Products",
      description: "The whole page.",
      props: [
        { name: "products", type: "Product[]", description: "What the shop sells. Leave it out while you load. They are read once, when they are there." },
        { name: "loading", type: "boolean", description: "Shows gray shapes, also when products is missing." },
        { name: "onRetry", type: "() => void", description: "Shows a message that loading failed, with a button that calls this." },
        { name: "server", type: "ProductServer", description: "How to save, delete and upload. Throw an error when one fails." },
        { name: "company, logo, links, bottomLinks, current, user, accountLinks, onSignOut", type: "SidebarLayout props", description: "Your menu on the left, the same as on your other pages. bottomLinks, logo, accountLinks and onSignOut can be left out." },
      ],
    },
    { name: "ProductsList", description: "The rows or cards, with one block for each variant." },
    { name: "ProductsVariants", description: "The table with the stock and the price of every variant." },
    { name: "fitVariants", description: "Makes one variant for each combination of the options and keeps the stock. In products-stock.ts, without React." },
  ],
  keyboard: [
    { keys: "Up / Down arrow, Home, End", action: "Go through the list. In the grid, left and right work too." },
    { keys: "Shift + Up / Down arrow", action: "Selects the next product too." },
    { keys: "Shift + click on a checkbox", action: "Selects everything between this one and the last one." },
    { keys: "Esc", action: "Selects nothing. In the stock table, it brings the old number back." },
    { keys: "Arrows and Enter", action: "In the stock table, they go from cell to cell." },
    { keys: "Ctrl or Cmd + S", action: "Saves the open product." },
  ],
  accessibility: [
    "The blocks are only for the eye. The words beside them say the same, such as “Black M: 3 left”.",
    "Low is orange and sold out is red with a line around it, and both are in words too, so color is never the only sign.",
    "Every stock field has the name of its variant and says if it is low or sold out.",
    "After a product is saved, deleted or closed, the focus goes to the next place that makes sense.",
  ],
  aiNotes: [
    "Show it as the whole page, from a client component, since server holds functions. It already has a <main> and an h1. Put one <Toaster /> in the root layout, since undo is in the toasts.",
    "server has to save, delete and upload for real. The page shows a change at once, and says when it was not saved. Set `locale` and `currency` at the top of products-stock.ts.",
    "Prices are whole cents. A variant without a price costs the same as the product, so do not copy the price into every variant.",
    "Changes wait in a draft until people press Save. If somebody buys something in that time, the number in the draft is too old. Let your server compare it with the current stock, or send the difference.",
    "A new product gets an id that starts with “new-”. If your server gives another one, map it in `save`.",
    "Low stock is counted for each variant, not for the product: 40 jackets with no black M still show up.",
    "All products are in the page, and 50 show at a time. This is fine up to a few thousand. With more, search and sort on your server.",
  ],
  related: ["bulk-actions", "invoices", "file-upload", "money-input", "table", "product-list"],
};

import type { ComponentDocs } from "./types";

export const productViewer: ComponentDocs = {
  name: "product-viewer",
  whenToUse: ["A product with something to see on every side: headphones, a lamp, shoes, a bag.", "Explaining four or five parts by turning the product to each of them."],
  whenNotToUse: [
    "Sizes, stock, delivery and the cart. Use product page, and put this above it or behind a link.",
    "Flat things such as posters, and photos from only a few sides. Use photo viewer or carousel.",
    "A list of many products. Use product list.",
  ],
  examples: [
    {
      title: "Product viewer",
      description: "Drag the headphones around, let go while moving, then press One wheel to see it from behind.",
      file: "examples/product-viewer/basic.tsx",
    },
  ],
  parts: [
    {
      name: "ProductViewer",
      props: [
        { name: "product", type: "ViewerProduct", description: "Leave it out while you load. The name, kind, text, price, colors, and the points with their place on the product. It needs at least one color." },
        { name: "parts", type: "Part[]", description: "The shape, for colors without photos. Without parts and photos the stage is empty. It is made of skins: small functions that give a point for two numbers. See product-viewer-mesh.ts." },
        { name: "defaultColor", type: "string", default: "the first one", description: "The id of the color it starts with." },
        { name: "onColorChange", type: "(color: string) => void", description: "Called when people choose another color." },
        { name: "action", type: "ReactNode", description: "What people do next, such as a button for the cart, or a link to the product page. Without it, only the price is there." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the price." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when product is missing." },
      ],
    },
    { name: "ViewerColor", description: "photos takes pictures of one whole turn to the right, the front first. 24 or 36 work well. Then nothing is drawn, and the viewer shows the picture for each direction." },
  ],
  keyboard: [
    { keys: "Arrow left and right", action: "On the ruler: turn the product a little." },
    { keys: "Arrow up and down", action: "On the ruler: look from higher or lower. Not with photos." },
    { keys: "Page up and Page down", action: "A quarter turn." },
    { keys: "Home", action: "Back to the front." },
    { keys: "Enter or Space", action: "On a point or its line in the list: turns the product to it, or back again." },
  ],
  accessibility: [
    "The ruler is a slider that says which side can be seen, such as from the back left.",
    "Everything about the product is in the list, in words. Pressing a line does the same as pressing its point.",
    "Points on the side that looks away cannot be pressed or reached. The list always works.",
    "On a phone, dragging sideways turns the product, and dragging up or down scrolls the page.",
    "With reduced motion, the product is in its new place at once.",
    "Without WebGL, a sentence says so, and the list and the colors go on working.",
  ],
  aiNotes: [
    "With photos of the real product, put them into photos of each color and leave parts alone. They need the same light, distance and middle. This is the usual way for a shop.",
    "Without photos, build the product from bar, pebble and ring in product-viewer-mesh.ts, as the example does, and pass it as parts. x is right, y is up, z is to the person, and the whole product is about 2.4 high.",
    "at of a point is in the same measure. out is the direction this side looks in, and hides the point when it is behind. zoom is how close it comes. Check each point by pressing it.",
    "Nothing else is loaded: the drawing is some hundred lines of WebGL in product-viewer-paint.ts. It only draws when something moves.",
    "The colors of the product are written as #rrggbb and stay the same on a dark page. They need all six digits.",
    "Use one or a few on a page. With many, the browser stops drawing the oldest ones.",
    "Pass action to connect your cart. Take the chosen color from onColorChange.",
  ],
  related: ["product-page", "photo-viewer", "carousel", "product-list"],
};

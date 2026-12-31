import type { ComponentDocs } from "./types";

export const tiltCard: ComponentDocs = {
  name: "tilt-card",
  whenToUse: ["One special thing, such as a member card, a prize or a gift.", "A few products or apps, with a small tilt."],
  whenNotToUse: ["Text people read or forms they fill in. Use card.", "Long lists. Many moving cards are tiring.", "A product people turn around to look at. Use product-viewer."],
  examples: [
    { title: "A prize", description: "It turns once when it comes into view. The seal floats highest, and its foil changes with the angle.", file: "examples/tilt-card/basic.tsx" },
    { title: "A certificate", description: "A dark card shows the light best.", file: "examples/tilt-card/member.tsx" },
    { title: "A photo", description: "The photo lies deep, and the words float above it.", file: "examples/tilt-card/photo.tsx" },
    { title: "Apps", description: "A smaller tilt, and the whole card is one link.", file: "examples/tilt-card/products.tsx" },
  ],
  parts: [
    {
      name: "TiltCard",
      description: "Follows the pointer and adds the light and the shadow. Put your card in it.",
      props: [
        { name: "tilt", type: "number", default: "8", description: "How far it turns at the edge, in degrees. Up to 12 looks calm." },
        { name: "hint", type: "boolean", default: "false", description: "Turns once by itself when people first see it. For one card on the page." },
      ],
    },
    {
      name: "TiltLayer",
      description: "A part of the card that is closer or further away than the rest.",
      props: [{ name: "depth", type: "number", description: "How far it moves at the edge, in pixels. Below zero it lies deeper." }],
    },
    { name: "TiltFoil", description: "Silver foil that changes with the angle. Give it a size with className, and a shape with a clip-path or a mask." },
  ],
  keyboard: [],
  accessibility: [
    "The movement is only decoration. Nothing is hidden behind it, so people without a pointer miss nothing.",
    "Links and buttons in the card work as usual, and the focus ring turns with the card.",
    "With reduced motion the card stands still.",
    "On a touch screen it follows a finger that moves sideways. Scrolling up and down still works.",
  ],
  aiNotes: [
    "TiltCard draws no card. Put a card, or a div with a background, in it.",
    "The light has the same round corners as card, rounded-xl. If your card has others, give TiltCard the same rounded class.",
    "Do not give the card its own shadow or a white edge. TiltCard draws both, and they move with the light.",
    "On a photo that fills the card, put a dark scrim between the photo and white words, as in the photo example, or they cannot be read.",
    "Set the width on TiltCard, not on the card in it, or the light is wider than the card.",
    "A photo in a TiltLayer needs overflow-hidden around it and a scale of 110% on it, or its edge shows when it moves.",
    "Use hint on one card only. A page where many cards move by themselves looks broken.",
  ],
  related: ["card", "ticket", "expandable-card", "product-viewer"],
};

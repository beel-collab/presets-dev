import type { ComponentDocs } from "./types";

export const imageZoom: ComponentDocs = {
  name: "image-zoom",
  whenToUse: ["A picture on the page where small things matter, such as fabric, wear, a plan or a map.", "Pointing at a detail: the lens can rest on it, and your own buttons can move it."],
  whenNotToUse: ["Seeing a picture large, or a whole album. Use photo-viewer.", "Pictures with nothing small to find.", "Comparing two pictures. Use image-compare."],
  examples: [
    { title: "Details to look at", description: "The lens rests on one detail. Move over the picture, press to look even closer, or choose another detail.", file: "examples/image-zoom/basic.tsx" },
    { title: "Only the picture", description: "The lens comes with the mouse, or with the button.", file: "examples/image-zoom/plan.tsx" },
  ],
  parts: [
    {
      name: "ImageZoom",
      props: [
        { name: "src", type: "string", description: "The picture on the page." },
        { name: "alt", type: "string", description: "What is in it." },
        { name: "zoomSrc", type: "string", default: "src", description: "A larger file with the same crop, for the lens. It loads when the lens opens for the first time." },
        { name: "zoom", type: "number", default: "2.5", description: "How much larger things are under the lens. A press doubles it." },
        { name: "defaultPoint", type: "{ x: number; y: number } | null", default: "null", description: "Where the lens rests, from 0 to 1. It comes back here when the mouse leaves." },
        { name: "point", type: "{ x: number; y: number } | null", description: "Where the lens is, when you control it. null closes it." },
        { name: "onPointChange", type: "(point: ZoomPoint | null) => void", description: "Called when the lens moves, opens or closes." },
        { name: "label", type: "string", default: '"Look closer"', description: "The name of the button in the corner." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On the button: opens or closes the lens." },
    { keys: "Arrow keys", action: "Open the lens and move it." },
    { keys: "+ / -", action: "Look closer, or less close." },
    { keys: "Esc", action: "Closes the lens." },
  ],
  accessibility: [
    "One button in the corner does everything the mouse does, together with the keys.",
    "With a finger, a press opens the lens where you press. Then hold the lens to move it. It sits above the finger, so nothing is covered. The page still scrolls beside it.",
    "The lens shows no new content to screen readers. Write what matters in the alt text or beside the picture.",
    "With reduced motion the lens does not glide.",
  ],
  aiNotes: [
    "zoomSrc needs the same crop as src, only larger. Another crop makes the picture jump under the lens.",
    "Make zoomSrc about zoom times as wide as the picture on the page. Without it the lens only shows larger, not sharper.",
    "Give it an aspect class, such as aspect-4/3, so the page does not jump while the picture loads.",
    "When you control point, also pass defaultPoint. Without it the lens closes when the mouse leaves.",
    "Do not put it inside a link or a button. It has its own button.",
  ],
  related: ["photo-viewer", "image-compare", "product-page"],
};

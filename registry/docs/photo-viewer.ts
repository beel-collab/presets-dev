import type { ComponentDocs } from "./types";

export const photoViewer: ComponentDocs = {
  name: "photo-viewer",
  whenToUse: ["Pictures where the details matter, such as things to buy, places to stay or damage to report.", "An album of small pictures that people want to see large, one after the other."],
  whenNotToUse: ["Pictures that only decorate the page.", "Slides with text or cards. Use carousel.", "Something other than a picture over the page. Use dialog."],
  examples: [
    { title: "An album", description: "Press a picture. Then use the arrow keys, swipe, press twice to zoom, or pull it down to close.", file: "examples/photo-viewer/basic.tsx" },
    { title: "One picture", description: "Without the buttons and the count.", file: "examples/photo-viewer/one.tsx" },
  ],
  parts: [
    {
      name: "PhotoViewer",
      description: "Goes around the small pictures. It draws nothing on the page itself.",
      props: [
        { name: "photos", type: "Photo[]", description: "The pictures: src and alt, and if you like caption, width, height and preview, the address of a small version." },
        { name: "label", type: "string", default: '"Pictures"', description: "What the pictures are. Screen readers say it when it opens." },
        { name: "index", type: "number", description: "The number of the picture that shows, from 0, when you control it." },
        { name: "defaultIndex", type: "number", default: "0", description: "The first one, when you open it without a small picture." },
        { name: "onIndexChange", type: "(index: number) => void", description: "Called when another picture shows." },
        { name: "open", type: "boolean", description: "Whether it is open, when you control it." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Whether it starts open." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." },
      ],
    },
    {
      name: "PhotoViewerTrigger",
      description: "The small picture on the page. It is a button.",
      props: [
        { name: "index", type: "number", default: "0", description: "Which picture it opens, from 0." },
        { name: "children", type: "ReactNode", default: "the picture, cut to fill the button", description: "Your own img, such as the image part of your framework." },
        { name: "...props", type: "Base UI Dialog.Trigger props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On a small picture: opens it." },
    { keys: "Left / Right arrow", action: "Shows the picture before or after. When zoomed in, all four arrow keys move the picture." },
    { keys: "Home / End", action: "Shows the first or the last picture." },
    { keys: "+ / -", action: "Zooms in or out. 0 shows the whole picture again." },
    { keys: "Esc", action: "Closes it." },
  ],
  accessibility: [
    "The focus moves into the window, stays there, and goes back to the small picture that was pressed.",
    "The alt text names the small picture and the large one. The place, such as 2 of 5, is read out when it changes.",
    "Everything that works with fingers also has a button or a key.",
    "A picture that does not load says so, with its alt text and a button to try again.",
    "With reduced motion, pictures change and open at once.",
  ],
  aiNotes: [
    "Write an alt for every picture that says what is in it. The caption is extra and does not replace it.",
    "Give width and height, the size of the file in pixels. Without them the place takes its shape from the small picture, and may jump when the large one arrives.",
    "For large files, pass a small version as preview and use it in the page too. Without preview, the img inside the trigger fills the place while the large one loads.",
    "The index of a trigger is the place in photos, not in the row of small pictures. When you filter one list, filter both.",
    "Do not put another button or link inside PhotoViewerTrigger, and do not nest it in one.",
    "It is always dark. That comes from the class dark on the window, so your project needs the usual shadcn .dark colors. Without them it follows your light colors.",
    "It goes from left to right. For languages from right to left it needs changes. It shows pictures only, no video.",
  ],
  related: ["carousel", "dialog", "product-page", "product-viewer"],
};

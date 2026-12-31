import type { ComponentDocs } from "./types";

export const bottomSheet: ComponentDocs = {
  name: "bottom-sheet",
  whenToUse: [
    "A list or details that always stay on the screen, over a map, a photo or a player.",
    "People switch often between what is behind and what is in the sheet.",
  ],
  whenNotToUse: [
    "Something that opens with a press and closes again. Use a drawer, it also has heights on phones.",
    "A question or a short form. Use a dialog.",
    "A wide screen with room for both. Put the list next to the map.",
  ],
  examples: [
    { title: "Over a photo", description: "Drag the sheet, or choose another hotel. The photo behind it follows.", file: "examples/bottom-sheet/basic.tsx" },
    { title: "A player", description: "Low, it shows what is playing. High, it shows all chapters.", file: "examples/bottom-sheet/player.tsx" },
  ],
  parts: [
    {
      name: "BottomSheet",
      description: "Lies at the bottom of the nearest parent with a position, such as relative.",
      props: [
        { name: "aria-label", type: "string", description: "Required. Names the sheet." },
        { name: "heights", type: '(number | "header")[]', default: '["header", 0.5, 0.92]', description: 'Where it can rest, lowest first. A number is a part of the parent\'s height. "header" shows only the header.' },
        { name: "height", type: 'number | "header"', description: "Where it rests now, one of heights, when you control it." },
        { name: "defaultHeight", type: 'number | "header"', default: "the lowest", description: "Where it rests at first." },
        { name: "onHeightChange", type: "(height: SheetHeight) => void", description: "Called when it comes to rest at another height, not while people drag." },
        { name: "labels", type: "{ more: string; less: string }", default: '{ more: "Show more", less: "Show less" }', description: "What the handle says to screen readers." },
      ],
    },
    { name: "BottomSheetHeader", description: "Always on the screen, with the handle on top. People drag the sheet by it." },
    { name: "BottomSheetBody", description: "The part that scrolls. Its end can be reached at every height." },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On the handle, goes to the next height. From the tallest, back to the lowest." },
    { keys: "Up / Down", action: "On the handle, makes it taller or shorter." },
    { keys: "Tab", action: "Skips the content while only the header shows." },
  ],
  accessibility: [
    "The handle is a button, so nobody has to drag.",
    "The sheet is a named region. It takes no focus and blocks nothing behind it.",
    "With reduced motion it changes its height at once. It still follows the finger.",
  ],
  aiNotes: [
    "The parent needs a height and position: relative. Without a height the sheet has nothing to measure.",
    "BottomSheetHeader must be the first child of BottomSheet, and BottomSheetBody the next. Everything long goes in the body.",
    "It is always there, so it has no open prop and no trigger. For something that opens and closes, use Drawer.",
    "height must be one of heights. Another number falls back to the lowest.",
    "Keep what people chose behind the sheet in the upper part of the screen. At 0.5 the lower half is covered.",
    "To bring a row into view, call scrollTo on the body through its ref. scrollIntoView would also scroll the page.",
  ],
  related: ["drawer", "swipe-actions", "resizable-panels", "scroll-area"],
};

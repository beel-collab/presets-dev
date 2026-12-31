import type { ComponentDocs } from "./types";

export const drawer: ComponentDocs = {
  name: "drawer",
  whenToUse: [
    "The details of one thing in a list, while the list stays in place.",
    "A form that is too long for a dialog but does not need its own page.",
  ],
  whenNotToUse: [
    "A short question or one field. Use a dialog.",
    "A small box next to a button. Use a popover.",
    "Something people should be able to link to. Use a page.",
  ],
  examples: [
    { title: "Details", file: "examples/drawer/details.tsx" },
    { title: "One from another", description: "The first drawer steps back while the second is open.", file: "examples/drawer/nested.tsx" },
    { title: "Next to the page", description: "With modal={false} the page stays in use.", file: "examples/drawer/beside.tsx" },
  ],
  parts: [
    {
      name: "Drawer",
      description: "Holds everything and keeps track of whether it is open.",
      props: [
        { name: "side", type: '"right" | "left" | "bottom"', default: '"right"', description: "Where it comes from. On phones it always comes from the bottom." },
        { name: "snapPoints", type: "number[]", default: "[0.5, 1]", description: "The heights a bottom sheet rests at, as parts of the screen, lowest first. Use [1] to open it at the height of its content." },
        { name: "modal", type: "boolean", default: "true", description: "Set it to false to keep the page in use. A press outside then does not close it." },
        { name: "open", type: "boolean", description: "Whether it is open, when you control it." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." },
      ],
    },
    { name: "DrawerTrigger", description: "Opens it. Pass a Button to render." },
    {
      name: "DrawerContent",
      description: "The panel.",
      props: [
        { name: "showCloseButton", type: "boolean", default: "true", description: "Shows the X in the corner." },
        { name: "initialFocus", type: "RefObject", description: "What gets focus first. By default, the panel itself." },
        { name: "finalFocus", type: "RefObject", description: "What gets focus after it closes. By default, the button that opened it." },
      ],
    },
    { name: "DrawerHeader", description: "Holds the title and description." },
    { name: "DrawerTitle", description: "Required. Names the drawer." },
    { name: "DrawerDescription", description: "One line under the title." },
    { name: "DrawerBody", description: "The part that scrolls." },
    { name: "DrawerFooter", description: "The actions. They stay on the screen at every height." },
    { name: "DrawerClose", description: "Closes it. Pass a Button to render." },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens it from its trigger. On the handle of a sheet, makes it taller or shorter." },
    { keys: "Tab / Shift + Tab", action: "Moves inside the drawer. A sheet gets taller when the next control is inside its content." },
    { keys: "Esc", action: "Closes the one in front." },
  ],
  accessibility: [
    "Focus moves into the drawer, stays there, and returns to the trigger when it closes.",
    "The handle of a sheet is a button, so nobody has to drag.",
    "With reduced motion it appears at once. It still follows the finger.",
  ],
  aiNotes: [
    "Always include a DrawerTitle.",
    "Put long content in DrawerBody. Nothing else scrolls.",
    "With a form around DrawerBody and DrawerFooter, give the form className=\"flex min-h-0 flex-1 flex-col\", or the content cannot scroll.",
    "For a list, use one Drawer for all rows. Keep the chosen row and open in two states, so the content stays while it closes.",
    "To open a drawer from another one, put the second Drawer inside the DrawerContent of the first. The first one then steps back.",
    "Change the width with className on DrawerContent, such as sm:w-[32rem].",
  ],
  related: ["dialog", "popover", "field", "drawer-stack"],
};

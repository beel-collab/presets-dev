import type { ComponentDocs } from "./types";

export const themeSplit: ComponentDocs = {
  name: "theme-split",
  whenToUse: ["A website with some character, where people switch between light and dark now and then.", "One button in a header, a footer or the settings."],
  whenNotToUse: [
    "People should also be able to follow their device. Use theme-switcher, it has three options.",
    "An app where nothing should come between people and their work. Use theme-switcher, it changes the page at once.",
    "Together with theme-rise. They do the same thing, so pick one.",
  ],
  examples: [
    { title: "With words", description: "Connected to this page with next-themes. A press changes the whole page.", file: "examples/theme-split/basic.tsx" },
    { title: "In a header", description: "Only the icon. This one changes the whole page too.", file: "examples/theme-split/header.tsx" },
  ],
  parts: [
    {
      name: "ThemeSplit",
      description: "A Button. It also takes its other props, such as variant and size.",
      props: [
        { name: "value", type: '"light" | "dark" | undefined', description: "The theme that is on now. Leave it undefined until you know it." },
        { name: "onValueChange", type: "(theme) => void", description: "Change and save the theme here, right away." },
        { name: "iconOnly", type: "boolean", default: "true", description: "Set it to false to show the words too." },
        { name: "labels", type: "{ light: string; dark: string }", default: '{ light: "Switch to light", dark: "Switch to dark" }', description: "What a press does, for each theme it can lead to." },
      ],
    },
  ],
  keyboard: [{ keys: "Enter / Space", action: "Switches the theme. A press while it still moves ends that and switches back." }],
  accessibility: [
    "The name of the button says what a press does, also when only the icon shows.",
    "With reduced motion, and in browsers without view transitions, the page changes at once.",
  ],
  aiNotes: [
    "It does not change the theme by itself. Connect value and onValueChange, as the example does with next-themes. next-themes is not installed with it.",
    "Pass resolvedTheme from next-themes, not theme. theme can be system, and this button only knows light and dark.",
    "The class or attribute on <html> must change inside onValueChange, without waiting for a server or a timer. Otherwise the old page sweeps over itself.",
    "The server does not know the theme. Pass undefined until the page runs in the browser, or React reports a hydration error.",
    "Do not add your own transition to colors for this. The sweep is a picture of the whole page, also of what is fixed on it.",
  ],
  related: ["theme-switcher", "theme-rise", "button"],
};

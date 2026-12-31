import type { ComponentDocs } from "./types";

export const themeSwitcher: ComponentDocs = {
  name: "theme-switcher",
  whenToUse: ["Letting people pick light, dark or the setting of their device.", "In a footer, a user menu or a settings page."],
  whenNotToUse: ["A site with only one theme.", "Other settings with a few options. Use a segmented control.", "One button on a website where the change may be a small show. Use theme-rise or theme-split."],
  examples: [
    { title: "Basic", description: "Connected to this page with next-themes. Press one to try it.", file: "examples/theme-switcher/basic.tsx" },
    { title: "With words", file: "examples/theme-switcher/settings.tsx" },
  ],
  parts: [
    {
      name: "ThemeSwitcher",
      description: "The three options. It also takes the other props of SegmentedControl.",
      props: [
        { name: "value", type: '"light" | "dark" | "system"', description: "What people chose. Leave it undefined until you know it, and nothing is marked." },
        { name: "onValueChange", type: "(theme) => void", description: "Called when people choose. Change and save the theme here." },
        { name: "iconOnly", type: "boolean", default: "true", description: "Set it to false to show words instead of icons." },
        { name: "labels", type: "{ light, dark, system }", description: "The words, for another language." },
        { name: "aria-label", type: "string", default: '"Theme"', description: "Names the control for screen readers." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chosen theme, then out." },
    { keys: "Arrow keys", action: "Choose the next or previous theme." },
  ],
  accessibility: [
    "It is a radio group with the name Theme and three named options, also when only the icons show.",
    "The page changes color at once. Nothing fades or moves across the screen.",
  ],
  aiNotes: [
    "It does not change the theme by itself. Connect value and onValueChange, as the example does with next-themes. next-themes is not installed with it.",
    "Pass theme from next-themes, not resolvedTheme. Otherwise System is never marked.",
    "The server does not know the theme. Pass undefined until the page runs in the browser, or React reports a hydration error.",
    'Without next-themes: save the choice, add or remove the class "dark" on <html>, and follow prefers-color-scheme while the choice is system. Do the same in a small script in <head>, or the page flashes on load.',
    "Do not add a transition or an animation to the theme change. The switcher turns transitions off for a moment on purpose.",
  ],
  related: ["theme-rise", "theme-split", "segmented-control", "dropdown-menu", "switch"],
};

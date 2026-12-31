import type { ComponentDocs } from "./types";

export const userMenu: ComponentDocs = {
  name: "user-menu",
  whenToUse: [
    "In the corner of an app where people sign in, for their account and settings.",
    "When light or dark and signing out need a fixed place.",
  ],
  whenNotToUse: [
    "Switching between companies or teams. Use a workspace switcher.",
    "A whole sidebar or top bar. The app sidebar and top bar blocks already have an account menu.",
    "The main pages of the app. People must see those without opening a menu.",
  ],
  examples: [
    { title: "In the top bar", description: "It starts open here. Light or dark changes this website. The first try to sign out fails, and the menu says so.", file: "examples/user-menu/basic.tsx" },
    { title: "Only the picture", description: "For narrow places. A long name and email are cut off, and there is one more row.", file: "examples/user-menu/compact.tsx" },
  ],
  parts: [
    {
      name: "UserMenu",
      description: "The button with the picture, and its menu.",
      props: [
        { name: "user", type: "{ name: string; email: string; photo?: string }", description: "The person who is signed in. Without a photo, the first letters show." },
        { name: "links", type: "UserMenuLink[]", description: "label and href, and if you like icon, keys, note and external." },
        { name: "plan", type: "{ name, href, action?, used?, detail? }", description: "The plan and how much of it is used, as a link above the links. used goes from 0 to 1." },
        { name: "children", type: "ReactNode", description: "More rows after the links, such as a DropdownMenuItem." },
        { name: "theme", type: '"light" | "dark" | "system"', description: "The chosen theme." },
        { name: "onThemeChange", type: "(theme: Theme) => void", description: "Saves the theme. Without it, the choice does not show." },
        { name: "onSignOut", type: "() => Promise<unknown>", description: 'Signs out. Throw when it did not work. Without it, there is no "Sign out".' },
        { name: "compact", type: "boolean", default: "false", description: "Shows only the picture on the button." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Is open when the page loads. It does not take the focus, and it closes when people scroll it to the top of the page." },
        { name: "side, align", type: "string", default: '"bottom", "end"', description: "Where the menu opens." },
        { name: "themeLabels", type: "Record<string, string>", description: "The words title, light, dark and system, for another language." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter, Space or arrow down", action: "Opens the menu." },
    { keys: "Arrow up and down, or the first letters", action: "Move between the rows." },
    { keys: "Arrow left and right", action: "Move between light, dark and system." },
    { keys: "Esc", action: "Closes the menu and goes back to the button." },
  ],
  accessibility: [
    "The button says whose account it is.",
    "Links are real links, so people can open them in a new tab.",
    "Choosing a theme keeps the menu open. The three icons have names.",
    "When signing out fails, the menu says that people are still signed in.",
  ],
  aiNotes: [
    "The component does not change the theme by itself. Set and save it in onThemeChange, for example with setTheme of next-themes.",
    "Return the promise from onSignOut, and throw when it failed. Go to the sign-in page after it worked.",
    "Use defaultOpen only to show the menu, for example on a page about it. In an app people open it.",
    "Say in detail of plan what used means, because the bar has no text for screen readers.",
    "keys only shows the shortcut. Your app has to listen for it.",
    "Give every link an icon, or none. Then \"Sign out\" gets one too.",
    "Keep it to three to six links. Put everything else on the settings page.",
    "On the server the theme is not known yet. That is fine here, because the menu is closed in the first render.",
  ],
  related: ["workspace-switcher", "dropdown-menu", "theme-switcher", "app-sidebar", "top-bar"],
};

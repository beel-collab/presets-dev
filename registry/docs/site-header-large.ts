import type { ComponentDocs } from "./types";

export const siteHeaderLarge: ComponentDocs = {
  name: "site-header-large",
  whenToUse: [
    "The top of a website with many pages, such as several products, kinds of customers and help.",
    "People need to see what you offer before they press a link.",
  ],
  whenNotToUse: [
    "Three to five links and one action. Use site header: it is smaller and easier to read.",
    "The top of an app that people are signed in to. Use top bar.",
    "Only the menus, in a header you already have. Use navigation menu.",
  ],
  examples: [
    { title: "Large site header", description: "Go to a menu and on to the next one. Make the window narrow to see the phone menu.", file: "examples/site-header-large/basic.tsx" },
  ],
  parts: [
    {
      name: "SiteHeaderLarge",
      props: [
        { name: "menus", type: "NavigationItem[]", description: "The menus and links. Each has a label, and either an href or groups of links. It is the same list as in navigation menu." },
        { name: "logo", type: "ReactNode", description: "Your logo, such as an img with the name as alt text." },
        { name: "company", type: "string", description: "Your name in words, when you have no logo." },
        { name: "homeHref", type: "string", default: '"/"', description: "Where the logo goes." },
        { name: "signIn", type: "{ label, href }", description: "A quiet link before the button. On a phone it is in the menu." },
        { name: "action", type: "{ label, href }", description: "The one button." },
        { name: "current", type: "string", description: "The address of this page, written as in the links. It is marked, and so is the menu it is in." },
        { name: "className", type: "string", description: "For the header." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Shows a link that skips the header first. Then it moves through the menus and buttons, and into an open panel." },
    { keys: "Left and Right", action: "Moves between the menus." },
    { keys: "Enter, Space or Down", action: "Opens a menu." },
    { keys: "Escape", action: "Closes it and goes back to its menu. On a phone it goes one step back first." },
  ],
  accessibility: [
    "The first Tab offers a link to skip the header, so nobody has to go through every menu.",
    "The menus are real links in a named navigation area. This page has aria-current.",
    "The phone menu keeps the focus inside, and gives it back to the menu button when it closes.",
    "Every link can be reached without JavaScript. Phones then show the menus in a line of their own.",
  ],
  aiNotes: [
    "The menus in the example are samples. Link only to pages that exist, and leave out menus and features you have nothing for.",
    "Pass the real pathname as current.",
    "Put it outside <main>, at the top of the page, and give <main> the id main, or the link that skips the header goes nowhere.",
    "The menus are used twice, wide and on a phone, from the same list. Change the list, not the two places.",
    "It switches to the phone menu by its own width, below 768 pixels. With longer names or more menus, change @3xl and @max-3xl to a larger size in all places.",
    "Keep one main action. It stays at the top and is at the bottom of the phone menu.",
  ],
  related: ["navigation-menu", "site-header", "top-bar", "footer", "landing-page"],
};

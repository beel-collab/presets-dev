import type { ComponentDocs } from "./types";

export const navigationMenu: ComponentDocs = {
  name: "navigation-menu",
  whenToUse: [
    "The header of a website with more pages than fit in one row, in two to five menus.",
    "Showing people what is behind each link, with a short line and one special thing.",
  ],
  whenNotToUse: [
    "Three to five links that need no menus. Use site header.",
    "A finished header with a logo and buttons. Use large site header, which has this menu inside.",
    "Actions, such as Rename or Delete. Use a dropdown menu.",
    "Pages inside an app. Use a sidebar.",
  ],
  examples: [
    { title: "Basic", description: "Go from one menu to the next, or straight from a menu to the far end of its panel.", file: "examples/navigation-menu/basic.tsx" },
    { title: "On a phone", description: "One menu over the whole page, in two steps, with the button at the bottom.", file: "examples/navigation-menu/phone.tsx" },
  ],
  parts: [
    {
      name: "NavigationMenu",
      description: "The menus in one row. All of them share one panel.",
      props: [
        { name: "items", type: "NavigationItem[]", description: "label with href for a link, or with groups and feature for a panel. Each group has a label and links with label, href, description and icon. feature is the one special card, with a picture." },
        { name: "current", type: "string", description: "The address of this page, written as in the links. The link and its menu are marked." },
        { name: "align", type: '"start" | "center" | "end"', default: '"start"', description: "Where the panel stands under its menu. It moves to stay inside the window." },
        { name: "delay", type: "number", default: "120", description: "How long the pointer has to rest on a menu before it opens, in milliseconds." },
        { name: "closeDelay", type: "number", default: "200", description: "How long it stays open after the pointer left, in milliseconds." },
        { name: "...props", type: "nav props", description: "Everything else is passed through. The default aria-label is Main." },
      ],
    },
    {
      name: "NavigationMenuPhone",
      description: "In navigation-menu-phone.tsx. A button that opens the same menus over the whole page.",
      props: [
        { name: "items", type: "NavigationItem[]", description: "The same items as in the wide menu." },
        { name: "current", type: "string", description: "The address of this page." },
        { name: "brand", type: "ReactNode", description: "Your logo, at the top while the menu is open." },
        { name: "actions", type: "ReactNode", description: "One or two buttons that stay at the bottom, near the thumb." },
        { name: "className", type: "string", description: "For the button, such as to hide it on wide screens." },
      ],
    },
  ],
  keyboard: [
    { keys: "Left and Right", action: "Moves between the menus." },
    { keys: "Enter, Space or Down", action: "Opens a menu." },
    { keys: "Tab", action: "Goes from an open menu into its panel, through the links, and on to the next menu." },
    { keys: "Up and Down", action: "Moves between the links in a panel." },
    { keys: "Escape", action: "Closes the panel and goes back to its menu. On a phone it goes one step back first." },
  ],
  accessibility: [
    "It is a named navigation area with real links in lists, not a menu of actions.",
    "The link to this page has aria-current. The menu it is in is marked too.",
    "On a phone each step moves the focus: to the title of the menu, and back to the menu that was pressed.",
    "Panels open with a press too, so nobody has to hover.",
  ],
  aiNotes: [
    "Links are plain a elements. To use the Link of your router, pass render={<Link href={...} />} to each BaseMenu.Link, and use Link in navigation-menu-phone.tsx.",
    "Pass the same items to NavigationMenu and NavigationMenuPhone, and show one of them at a time with container or media queries. The component does not switch by itself.",
    "current has to be the same text as the href, so pass the pathname, such as usePathname(). Without it nothing is marked.",
    "Give every item a different label. The label is also its id.",
    "Use at most three groups and one feature, or two groups and one feature on small laptops. More belongs on a page of its own.",
    "The links are in the HTML from the server. Without JavaScript the panels open by hovering or with the Tab key, but the phone button does nothing: see large site header for how it shows the wide menu then.",
    "Do not add your own hover handlers or a backdrop. Waiting, and moving to the panel at an angle, are taken care of.",
  ],
  related: ["site-header-large", "site-header", "dropdown-menu", "drawer"],
};

import type { ComponentDocs } from "./types";

export const sidebar: ComponentDocs = {
  name: "sidebar",
  fullPage: true,
  whenToUse: ["The frame around every page of an app with about four to ten main pages."],
  whenNotToUse: [
    "Public websites. Use a site header.",
    "Apps that will stay at two or three pages. Write a small bar on top, with links styled by buttonVariants.",
  ],
  examples: [{ title: "Sidebar", description: "Groups, a count of what waits for review, and the account at the bottom. Make it narrow to see the menu for phones.", file: "examples/sidebar/basic.tsx" }],
  parts: [
    {
      name: "SidebarLayout",
      description: "Puts the page next to the sidebar.",
      props: [
        { name: "current", type: "string", description: "The href of the link for the open page." },
        { name: "company", type: "string", description: "The name of your product, at the top." },
        { name: "logo", type: "ReactNode", description: "Your logo, an svg or img. Without it, the name shows in words." },
        { name: "links", type: "SidebarLink[]", description: "The main pages, each with label, href and icon. The icon is an SVG path on a 24 by 24 grid. Links with the same group stand together under its name. count shows how many things wait there." },
        { name: "bottomLinks", type: "SidebarLink[]", description: "Links that stay at the bottom, above the account, such as Settings and Help." },
        { name: "user", type: "{ name: string; email: string; photo?: string }", description: "The person who is signed in. photo is the address of a picture." },
        { name: "accountLinks", type: "{ label: string; href: string }[]", description: "The links in the menu of the person, such as Profile and Billing. Without them and onSignOut, the person shows without a menu." },
        { name: "onSignOut", type: "() => Promise<unknown>", description: "Signs the person out. Throw an error when it did not work. The menu stays open and says so. Without it, there is no “Sign out”." },
        { name: "children", type: "ReactNode", description: "The page. It goes inside <main>." },
        { name: "className", type: "string", description: "Changes the look of the outer box." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "The first press shows a “Skip to content” link. After that, it moves through the links." },
    { keys: "Esc", action: "Closes the menu on small screens and goes back to its button." },
  ],
  accessibility: [
    "Screen readers hear which page is open.",
    "The links are marked as the main navigation, and the page as the main content.",
    "On small screens, focus stays inside the menu while it is open.",
  ],
  aiNotes: [
    "Put it in the layout file, around the pages. Do not add another <main>, because it already has one.",
    "Pass the path of the open page as current. In Next.js that is usePathname(), in a small client component.",
    "Use the framework's own link instead of <a>, such as Link in Next.js, so pages open without a full reload.",
    "Use group from about six links on. Use count only for things that wait for this person, not for totals.",
    "company, links and user are required. Get the person from the project's own sign-in, and pass your logo as logo.",
    "onSignOut has to end the session on your server and then go to the sign-in page. Pass only links to pages that exist, also in accountLinks.",
  ],
  related: ["dashboard", "site-header", "dropdown-menu", "docs-sidebar", "mail-sidebar", "app-shell"],
};

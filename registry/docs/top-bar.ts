import type { ComponentDocs } from "./types";

export const topBar: ComponentDocs = {
  name: "top-bar",
  fullPage: true,
  whenToUse: ["The frame around every page of a small app with two to five main pages."],
  whenNotToUse: [
    "Apps with six pages or more. Use the sidebar block, or app-sidebar when people also switch between workspaces and projects.",
    "Public websites. Use a site header.",
    "Tabs inside one page. Use a page header or tabs.",
  ],
  examples: [{ title: "Top bar", description: "Make it narrow to see the links move to the bottom.", file: "examples/top-bar/basic.tsx" }],
  parts: [
    {
      name: "TopBar",
      description: "Puts the page under the bar.",
      props: [
        { name: "current", type: "string", description: "The href of the page that is open." },
        { name: "company", type: "string", description: "The name of your product." },
        { name: "logo", type: "ReactNode", description: "Your logo, an svg or img. Without it, the name shows in words." },
        { name: "pages", type: "TopBarPage[]", description: "Two to five pages, each with label, href and icon. The icon is an SVG path on a 24 by 24 grid." },
        { name: "user", type: "{ name: string; email: string }", description: "The person who is signed in." },
        { name: "accountLinks", type: "{ label: string; href: string }[]", description: "The links in the menu of the person, such as Profile and Billing. Without them and onSignOut, the person shows without a menu." },
        { name: "onSignOut", type: "() => Promise<unknown>", description: "Signs the person out. Throw an error when it did not work. The menu stays open and says so. Without it, there is no “Sign out”." },
        { name: "search", type: "CommandGroup[]", default: "[]", description: "What people can search for, next to the pages. Without it, they search only the pages." },
        { name: "action", type: "ReactNode", description: "One button that people need on every page. Leave it out when there is none." },
        { name: "children", type: "ReactNode", description: "The page. It goes inside <main>." },
        { name: "className", type: "string", description: "Changes the look of the outer box." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "The first press shows a “Skip to content” link. After that, it moves through the links, search and account." },
    { keys: "⌘K or Ctrl K", action: "Opens the search from anywhere." },
    { keys: "Esc", action: "Closes the search or the account menu and goes back to its button." },
  ],
  accessibility: [
    "Screen readers hear which page is open.",
    "The links are marked as the main navigation, and the page as the main content.",
    "On phones, the links are 56 pixels high and close to the thumb. They come after the page in the reading order.",
    "The line does not glide for people who ask for less motion.",
  ],
  aiNotes: [
    "Put it in the layout file, around the pages. Do not add another <main>, because it already has one. The line can only glide when the bar stays on the page.",
    "Pass the path of the open page as current. In Next.js that is usePathname(), in a small client component. It must be the same text as one href in pages. For a page inside another, such as /classes/12, pass /classes.",
    "Use the framework's own link instead of <a>, such as Link in Next.js, and its router inside goTo.",
    "Every page needs an icon, because phones show icons at the bottom. The path is drawn on a 24 by 24 grid.",
    "company, pages and user are required. Get the person from the project's own sign-in. Pass your logo as logo.",
    "onSignOut has to end the session on your server and then go to the sign-in page. Pass only links to pages that exist, also in accountLinks.",
    "The action button takes room from the name on small phones. Show only its icon there, with the words in an sr-only span. The example in the docs does this.",
    "On phones the links stick to the bottom of the screen. To use the space next to the home line of an iPhone, add viewport-fit=cover to the viewport.",
  ],
  related: ["sidebar", "app-sidebar", "page-header", "command-menu", "tab-bar"],
};

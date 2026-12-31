import type { ComponentDocs } from "./types";

export const appSidebar: ComponentDocs = {
  name: "app-sidebar",
  fullPage: true,
  whenToUse: [
    "The frame around a larger product, where people move between workspaces and projects all day.",
    "Apps where people want their own short list of favorites close by.",
  ],
  whenNotToUse: [
    "Apps with four to ten pages and nothing else in the sidebar. Use the sidebar block, which is one small file.",
    "Apps with two to five pages. Use a top bar.",
    "Files and folders inside each other. Put a tree view in the page.",
  ],
  examples: [{ title: "App sidebar", description: "Give a project a star, drag the favorites, and press “Only icons”.", file: "examples/app-sidebar/basic.tsx" }],
  parts: [
    {
      name: "AppSidebar",
      description: "Puts the page next to the sidebar.",
      props: [
        { name: "current", type: "string", description: "The href of the page or project that is open." },
        { name: "user", type: "{ name: string; email: string }", description: "The person who is signed in." },
        { name: "accountLinks", type: "{ label: string; href: string }[]", description: "The links in the menu of the person, such as Profile and Billing. Without them and onSignOut, the person shows without a menu." },
        { name: "onSignOut", type: "() => Promise<unknown>", description: "Signs the person out. Throw an error when it did not work. The menu stays open and says so. Without it, there is no “Sign out”." },
        { name: "pages", type: "Page[]", description: "The main pages, each with label, href and icon, and count for new things. The icon is an SVG path on a 24 by 24 grid." },
        { name: "workspaces", type: "Workspace[]", description: "The workspaces, each with id, name, projects and favorites. logo is a square svg or img that stands in for the name. Without it, the first letter and the name show. A project has id, label, href and done, from 0 to 1. The favorites are ids of projects." },
        { name: "workspaceLinks", type: "{ label: string; href: string }[]", description: "The links at the end of the menu of workspaces, such as Workspace settings." },
        { name: "onSaveFavorites", type: "(workspace: string, favorites: string[]) => Promise<unknown>", description: "Saves the ids of the favorites in their new order. Throw an error when it did not work. Without it, there are no stars and handles." },
        { name: "children", type: "ReactNode", description: "The page. It goes inside <main>." },
        { name: "defaultNarrow", type: "boolean", default: "false", description: "Starts with only the icons." },
        { name: "onNarrowChange", type: "(narrow: boolean) => void", description: "Called when people make it narrow or wide, so you can save it." },
        { name: "className", type: "string", description: "Changes the look of the outer box." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "The first press shows a “Skip to content” link. After that, it moves through everything in the sidebar, also the stars and handles." },
    { keys: "⌘K or Ctrl K", action: "Opens the search." },
    { keys: "⌘B or Ctrl B", action: "Makes the sidebar narrow or wide, except while people type in a field." },
    { keys: "Space on a handle, then ↑ ↓", action: "Moves a favorite. Space puts it down and Esc cancels." },
    { keys: "Esc", action: "Closes the sheet on small screens and goes back to its button." },
  ],
  accessibility: [
    "Screen readers hear which page is open, how many new things are in a page, and which projects are favorites.",
    "In the narrow sidebar the names stay there for screen readers, and show up next to the icons on hover and focus.",
    "The star and handle show up on hover and focus, and always on touch screens.",
    "A project is either in the favorites or in the list below. When people press its star it moves to the other list, and focus goes with it.",
  ],
  aiNotes: [
    "Put it in the layout file, around the pages. Do not add another <main>, because it already has one.",
    "Pass the path of the open page as current. In Next.js that is usePathname(), in a small client component. Use the framework's own link instead of <a>, and its router inside goTo.",
    "user, pages and workspaces are required. Load the user and workspaces on the server. New projects show up when you pass them.",
    "onSaveFavorites gets the ids in their new order, one call after the other. When it throws, the favorites stay as people put them, with a message and a button to try again.",
    "onSignOut has to end the session on your server and then go to the sign-in page. Pass only links to pages that exist, also in accountLinks and workspaceLinks.",
    "Changing the workspace only shows other projects. In a real app, also go to the start page of that workspace.",
    "To remember the narrow sidebar without a jump on load, save it in a cookie in onNarrowChange, read the cookie on the server and pass it as defaultNarrow. Do not use localStorage for the first render.",
    "The circle next to a project shows how much is done, from 0 to 1. The narrow sidebar has the pages only, because nobody can tell projects apart without their names. Use another icon when your projects have no such number.",
  ],
  related: ["sidebar", "top-bar", "page-header", "sortable-list", "command-menu", "mail-sidebar", "docs-sidebar"],
};

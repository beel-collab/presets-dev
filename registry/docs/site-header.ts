import type { ComponentDocs } from "./types";

export const siteHeader: ComponentDocs = {
  name: "site-header",
  whenToUse: ["The top of a public website, with three to five links and one main action."],
  whenNotToUse: [
    "Pages inside an app with many sections. Use a sidebar.",
    "A page with nowhere else to go, such as a sign-in page.",
  ],
  examples: [
    { title: "Site header", description: "Make the window narrow to see the menu.", file: "examples/site-header/basic.tsx" },
    { title: "Links at the start", description: "With a name in words, the open page marked and a theme switcher.", file: "examples/site-header/start.tsx" },
  ],
  parts: [
    {
      name: "SiteHeader",
      props: [
        { name: "logo", type: "ReactNode", description: "Your logo, such as an img with the name as alt text." },
        { name: "company", type: "string", description: "Your name in words, when you have no logo." },
        { name: "homeHref", type: "string", default: '"/"', description: "Where the logo goes." },
        { name: "links", type: "{ label, href }[]", description: "Three to five links. Without them there is no menu on phones." },
        { name: "action", type: "{ label, href }", description: "The one button. It is left out without it." },
        { name: "current", type: "string", description: "The href of the page that is open. Its link is marked." },
        { name: "layout", type: '"center" | "start"', default: '"center"', description: "The links in the middle, or next to the logo." },
        { name: "children", type: "ReactNode", description: "Something small before the button, such as a theme switcher." },
        { name: "className", type: "string", description: "Another ground. bg-background is one you cannot see through. With a theme from the design guide, on-brand is your color." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the links and the menu button." },
    { keys: "Enter or Space", action: "Opens or closes the menu on small screens." },
    { keys: "Escape", action: "Closes the menu and returns to the menu button." },
  ],
  accessibility: [
    "The links are a list inside a named navigation area.",
    "Screen readers hear if the menu is open or closed.",
    "The menu scrolls when it is taller than the screen.",
  ],
  aiNotes: [
    "On a site with more pages write /#prices and not #prices, or the link does nothing on the other pages.",
    "In Next.js, change the <a> in the file to Link, so other pages open without loading everything again.",
    "It stays on top while people scroll, so give the sections you link to scroll-mt-20, or html scroll-padding-top: 5rem. Otherwise it covers their titles.",
    "Link only to pages or sections that exist. A link such as #pricing needs an element with id=\"pricing\".",
    "Keep one main action, and use the same label and link as the main link in the hero.",
    "Put it outside <main>, at the top of the page. It stays in view while scrolling.",
    "With more than five links, use site-header-large. Its menus open into panels.",
  ],
  related: ["hero", "footer", "landing-page", "site-header-large"],
};

import type { ComponentDocs } from "./types";

export const footer: ComponentDocs = {
  name: "footer",
  whenToUse: [
    "The bottom of every public page.",
  ],
  whenNotToUse: [
    "Pages inside an app, where a sidebar already has the links.",
  ],
  examples: [
    { title: "Footer", file: "examples/footer/basic.tsx" },
    { title: "One row", description: "For small sites with a few pages.", file: "examples/footer/row.tsx" },
    { title: "Large", description: "Starts with one strong sentence on a gray ground.", file: "examples/footer/large.tsx" },
  ],
  parts: [
    {
      name: "Footer",
      props: [
        { name: "columns", type: "{ title, links: { label, href }[] }[]", description: "Two to four groups of links." },
        { name: "company", type: "string", description: "Your name, in the last line. Without a logo it also shows in words at the start." },
        { name: "logo", type: "ReactNode", description: "Your logo with the company name as alt text. Shown instead of the name." },
        { name: "homeHref", type: "string", default: '"/"', description: "Where the logo goes." },
        { name: "text", type: "string", description: "One short sentence about what you do." },
        { name: "legal", type: "{ label, href }[]", description: "Small links in the last line, such as privacy and terms." },
        { name: "social", type: "{ label, href, icon }[]", description: "Your other places. icon is a 24 × 24 svg, and label is its name." },
        { name: "copyright", type: "string", default: '"© {company}"', description: "The start of the last line, such as © 2026 Yard Bikes." },
        { name: "layout", type: '"columns" | "row" | "large"', default: '"columns"', description: "Groups of links, one low line, or your sentence in large words over the links. row shows all links without the group titles, and no text." },
        { name: "children", type: "ReactNode", description: "Shown below the text, such as a form for your newsletter or a theme switcher. In a row it stands above the last line." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the links." },
  ],
  accessibility: [
    "It is a real page footer with a named navigation area.",
    "The icons have a name for screen readers, and it shows when the pointer rests on them.",
    "The column titles are plain text, so they do not clutter the list of headings.",
  ],
  aiNotes: [
    "For row, pass one group with three to six links. More links need columns.",
    "In Next.js, change the <a> in the file to Link, so other pages open without loading everything again.",
    "Link only to pages that exist. Remove the rest.",
    "Do not invent legal pages. Ask the user for the privacy and terms links.",
    "Pass company and copyright, so the name and the year are yours.",
    "The icons in the example stand for photos, videos, community and code. Use the icons of the places you are really on.",
    "The form in the example is examples/footer/letter.tsx. Send the address to your server, or leave the form out.",
    "Put it outside <main>, so screen readers find it as the page footer.",
  ],
  related: ["cta", "contact"],
};

import type { ComponentDocs } from "./types";

export const docsSite: ComponentDocs = {
  name: "docs-site",
  whenToUse: ["The documentation of an API or a library, where people read, copy code and search for a name they saw in an error."],
  whenNotToUse: [
    "Help for customers who do not write code. Use the help center.",
    "News about each version. Use the changelog.",
    "One block of code in another page. Use the code block.",
  ],
  examples: [{ title: "Docs site", file: "examples/docs-site/basic.tsx" }],
  parts: [
    {
      name: "DocsSite",
      description: "The whole page. All pages are in it, and the address says which one shows.",
      props: [
        { name: "product", type: "string", description: "The name of what you explain. It is on top and in the search." },
        { name: "logo", type: "ReactNode", description: "Your logo, an svg or img. Without it, the name shows in words." },
        { name: "pages", type: "DocsPage[]", description: "All pages, in the order of the side list and of “Next”. The first one shows when the address has no page in it." },
        { name: "appHref", type: "string", description: "The address of your app, for the link on top. Without it, there is no link." },
      ],
    },
    { name: "DocsPageView", description: "One page with its contents, “Copy page”, and the previous and next page. In docs-site-page.tsx." },
    { name: "DocsCode", description: "One sample in every language, with the switch. In docs-site-code.tsx." },
    { name: "DocsSearch", description: "The search, over pages, parts of pages and names in the code. In docs-site-search.tsx." },
  ],
  keyboard: [
    { keys: "⌘K / Ctrl K, or /", action: "Opens the search." },
    { keys: "Left / Right arrow", action: "On the switch of a sample: changes the language of all samples." },
  ],
  accessibility: [
    "After a link or a search, the focus is on the title of the page, or on the heading that was chosen.",
    "The switch is a group of radio buttons. The sample whose switch was used stays in the same place on the screen.",
    "Without JavaScript all pages, links and languages can be reached. Only the search, “Copy page” and the memory for the language are not there.",
  ],
  aiNotes: [
    "Show it as the whole page: return <DocsSite product=… pages=… /> from the route. It already has a <main> and an h1.",
    "The types of a page are in docs-site-types.ts. Keep your pages in a file of your own, or make them from Markdown files on the server. Each id must be different, and so must the titles of the parts in one page. The text is Markdown, and `note` puts a colored box under it. Write every sample in every language: TypeScript says when one is missing.",
    "To add or remove a language, change `languages` in docs-site-language.ts, then the samples. The switch and the CSS follow.",
    "Put the words that people search for but that you do not use in the text into `words`, such as “idempotency” or “rate limit”.",
    "Pages are chosen with the part of the address after #, and shown with CSS (hash-pages.ts). Use plain <a href=\"#id\"> links. A router link that changes the address without the browser does not update :target, and nothing would show.",
    "With more than about 30 pages, or when search engines must find each one, give every page its own route: render one <DocsPageView page={page} pages={pages} /> without data-hash-page, and change pageHref.",
    "The address of a part comes from its title. When you change a title, old links to that part go to the first page.",
  ],
  related: ["help-center", "code-block", "command-menu", "changelog", "docs-sidebar"],
};

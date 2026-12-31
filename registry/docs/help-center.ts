import type { ComponentDocs } from "./types";

export const helpCenter: ComponentDocs = {
  name: "help-center",
  whenToUse: ["The public help pages of a product or a shop, where people want one answer quickly and a person when there is none."],
  whenNotToUse: [
    "Documentation for developers, with code. Use the docs site.",
    "Five or six questions on a landing page. Use the FAQ.",
    "Questions that need an AI to read many pages first. Use the AI search.",
  ],
  examples: [{ title: "Help center", file: "examples/help-center/basic.tsx" }],
  parts: [
    {
      name: "HelpCenter",
      description: "The whole page. The first page, all articles and the form are in it, and the address says which one shows.",
      props: [
        { name: "articles", type: "HelpArticle[]", description: "All articles. topic is the name of one of the topics." },
        { name: "topics", type: "HelpTopic[]", description: "The groups on the first page, in their order. Each has a name, tint (classes for its color) and icon (an SVG path)." },
        { name: "contact", type: "HelpPerson", description: "How people reach a person: email, phone, hours and speed." },
        { name: "company", type: "string", description: "The name of your company, at the top." },
        { name: "logo", type: "ReactNode", description: "Your logo, an svg or img. Without it, the name shows in words." },
        { name: "links", type: "{ label: string; href: string }[]", description: "Links at the top, each with label and href." },
        { name: "picture", type: "string", description: "The address of a wide photo behind the title. Without it, the title stands on a soft color." },
        { name: "people", type: "string[]", description: "The names of the people who answer. They show as small pictures." },
        { name: "onSend", type: "(question) => Promise<unknown>", description: "Sends a question, with email and text. Throw an error when it did not work. The text stays in the form." },
        { name: "onFeedback", type: "(article, feedback) => Promise<unknown>", description: "Saves if an article helped. Gets null when people take it back. Throw an error when it did not work. Without it, nobody is asked." },
        { name: "searches", type: "string[]", default: "[]", description: "What people look for most. Each one is a button under the search." },
        { name: "notice", type: "{ text, article }", description: "Something that many people ask about today, with the id of the article that helps." },
      ],
    },
    { name: "HelpSearch", description: "The search. It shows the passage that answers, and then the other articles. In help-center-search.tsx." },
    { name: "HelpArticleView", description: "One article with its contents and “Did this help?”. In help-center-article.tsx." },
    { name: "HelpContact", description: "Email, phone and a form. In help-center-contact.tsx." },
  ],
  keyboard: [
    { keys: "/", action: "Goes to the search." },
    { keys: "Up / Down arrow", action: "Goes from the search to the results and back." },
    { keys: "Enter", action: "In the search: opens the best answer." },
    { keys: "Esc", action: "In the search: clears it." },
  ],
  accessibility: [
    "The best answer is read out while people type, so nobody has to leave the field to get it.",
    "After a link, the focus is on the title of the article, or on the heading that the link points at.",
    "Without JavaScript every link, article and the contact form work. Only the search and the rating are not there.",
  ],
  aiNotes: [
    "Show it as the whole page: return <HelpCenter> from the route. It already has a <main> and an h1.",
    "The types are in help-center-find.ts. Keep the articles in a file of your own, or load them on the server. Write `answer` as a full answer in one to three sentences: the search shows exactly that. Put the words your customers use into `keywords`.",
    "Articles are chosen with the part of the address after #, and shown with CSS (hash-pages.ts). Use plain <a href=\"#id\"> links. A router link that changes the address without the browser does not update :target, and nothing would show.",
    "With more than about 50 articles, or when each one must be found by search engines, give every article its own route. Keep HelpArticleView for the page, remove data-hash-page from it, and change the links.",
    "onSend has to reach real people, by email or in your support inbox. Without JavaScript the form opens the mail program with contact.email.",
    "The search runs in the browser over the texts in the page. It needs no server and no AI key.",
    "notice is for today’s problem. Leave it out when there is none.",
    "Pass company and logo, and in links the way back to your website and to the sign-in page.",
  ],
  related: ["docs-site", "ai-search", "faq", "contact", "support-widget"],
};

import type { ComponentDocs } from "./types";

export const linkPreview: ComponentDocs = {
  name: "link-preview",
  whenToUse: [
    "Links that people send or paste, in messages, comments and notes.",
    "A link in a text, where people want to see what is behind it before they go there.",
  ],
  whenNotToUse: [
    "Links to pages of your own app. You know their names, so write them.",
    "The sources of an answer from an AI. Use sources.",
    "A list of articles. Use cards.",
  ],
  examples: [
    { title: "In a message", description: "Paste a link into the text and its preview comes by itself. The X takes it away again.", file: "examples/link-preview/basic.tsx" },
    { title: "In a text", description: "Point at a link, or reach it with Tab.", file: "examples/link-preview/text.tsx" },
    { title: "No picture, loading, no preview", description: "All of them have the same height, so nothing jumps.", file: "examples/link-preview/states.tsx" },
  ],
  parts: [
    {
      name: "LinkPreview",
      description: "The preview. All of it is one link that opens in a new tab.",
      props: [
        { name: "url", type: "string", description: "Required. Only http and https addresses are shown." },
        { name: "info", type: "LinkInfo", description: "Title, and optionally site, description, picture and icon, when you already have them." },
        { name: "load", type: "(url: string) => Promise<LinkInfo | null>", description: "Gets the info from your server. Return null when the page has nothing to show." },
        { name: "layout", type: '"row" | "card"', default: '"row"', description: "A line with a small picture, or a card with a large one on top." },
        { name: "onRemove", type: "() => void", description: "Shows an X, for a message people still write." },
        { name: "labels", type: "{ failed, retry, remove, newTab }", description: "Replaces some of the words, for another language." },
      ],
    },
    { name: "useLinks", description: "Takes the text people write. Returns links, and remove for the X. It waits a moment after they stop typing." },
    { name: "findLinks", description: "Takes a text and returns the links in it, each one once." },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes to the link, then to Try again or the X." },
    { keys: "Enter", action: "Opens the page in a new tab." },
  ],
  accessibility: [
    "Screen readers hear one link with the title of the page, and that it opens in a new tab.",
    "The picture only decorates, so it is not read.",
    "Without a preview the address is still there and still a link.",
  ],
  aiNotes: [
    "A browser cannot read other websites. load must call your own server, which fetches the page and reads og:title, og:description, og:image and og:site_name.",
    "On that server, refuse private addresses such as localhost or 10.0.0.1, follow only a few redirects, and stop after a few seconds. The links come from strangers.",
    "Define load outside the component. A new function on every render asks for the same link again.",
    "Save the info together with the message and pass it as info. Then old messages do not ask your server again.",
    "Do not put it inside a link or a button. It is a link already.",
    "In a hover card, use layout=\"card\" and className=\"-m-4 w-auto max-w-none rounded-none border-0\".",
  ],
  related: ["hover-card", "sources", "message"],
};

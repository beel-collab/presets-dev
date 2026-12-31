import type { ComponentDocs } from "./types";

export const cookieBanner: ComponentDocs = {
  name: "cookie-banner",
  whenToUse: ["Your site uses cookies or similar storage that it does not strictly need, such as statistics or ads, and the law asks for permission."],
  whenNotToUse: ["You only use cookies the site cannot work without. In most countries you do not have to ask. A page that explains them is enough.", "News or offers. Use a banner."],
  examples: [{ title: "Basic", description: "Answer it, then open it again with “Cookie settings”.", file: "examples/cookie-banner/basic.tsx" }],
  parts: [
    {
      name: "CookieBanner",
      description: "Shows until people answer. Add it once, in the root layout.",
      props: [
        { name: "kinds", type: "{ id, name, description, required? }[]", description: "The kinds of cookies you use. A required one is always on." },
        { name: "policyHref", type: "string", description: "The page that explains your cookies." },
        { name: "children", type: "ReactNode", description: "What you use cookies for, in one or two sentences." },
        { name: "onChoice", type: "(choice: Record<string, boolean>) => void", description: "Called when people answer, with each id and yes or no." },
        { name: "version", type: "string", default: '"1"', description: "Change it when your cookies change. Then everyone is asked again." },
        { name: "days", type: "number", default: "180", description: "How long an answer counts." },
        { name: "remember", type: "boolean", default: "true", description: "Set it to false to forget the answer when the page closes." },
        { name: "storageKey", type: "string", default: '"cookie-choice"', description: "Where the answer is kept in localStorage." },
        { name: "...props", type: "section props", description: "Everything else is passed through." },
      ],
    },
    { name: "useCookieChoice(storageKey?)", description: "From cookie-choice. What people chose, such as { statistics: true }. It is undefined until they answer." },
    { name: "openCookieSettings(storageKey?)", description: "From cookie-choice. Opens the banner again. Call it from a button in your footer." },
    { name: "saveCookieChoice(choice, options?)", description: "From cookie-choice. Saves an answer from your own page, such as the account settings." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the answers. The page behind stays in use." },
    { keys: "Space", action: "Turns a kind on or off." },
  ],
  accessibility: [
    "It is a region with a name, not a dialog, so nobody is locked in.",
    "It does not take the focus when a page opens. It does when people open it themselves, and gives it back after the answer.",
    "Refusing takes one press and looks the same as accepting.",
  ],
  aiNotes: [
    "It only asks. It does not block anything: load statistics and ads only when useCookieChoice() has true for that id. While it is undefined, load nothing.",
    "Put a “Cookie settings” button in the footer that calls openCookieSettings(). People must be able to change their mind.",
    "Everything optional starts off. Do not turn it on for people.",
    "Place it before the header in the layout, so people with a keyboard reach it first.",
    "The answer is in localStorage, which a server cannot read. Set a cookie of your own in onChoice when the server needs it.",
    "Write the description of each kind for what the site really does. This is not legal advice, so have the texts checked.",
  ],
  related: ["banner", "switch", "toast", "footer"],
};

import type { ComponentDocs } from "./types";

export const supportWidget: ComponentDocs = {
  name: "support-widget",
  whenToUse: ["Help inside an app, on every page, without leaving what people are doing.", "Letting people write to your team, and reading the answers in the same place."],
  whenNotToUse: [
    "A public page with all help articles. Use the help center.",
    "The place where your team answers. Use the support inbox.",
    "A chat with an AI about the work on the page. Use the AI side panel.",
    "The first steps in a new product. Use the onboarding checklist.",
  ],
  examples: [
    {
      title: "Support widget",
      description: "Search for “money not arrived”, then write to the team and close the panel. The answer comes after a few seconds.",
      file: "examples/support-widget/basic.tsx",
    },
  ],
  parts: [
    {
      name: "SupportWidget",
      description: "The button in the corner and its panel. This is all you install. The page around it in the example is only a sample.",
      props: [
        { name: "articles", type: "SupportArticle[]", description: "{ id, title, answer, keywords?, sections: { title, text }[] }. The text is markdown." },
        { name: "suggested", type: "string[]", default: "the first three", description: "The ids of the articles that fit the page people are on." },
        { name: "talks", type: "SupportTalk[]", description: "Leave it out while you load. The conversations of this person: { id, messages, unread? }. Messages are oldest first." },
        { name: "team", type: "SupportTeam", description: "{ people, hours: { days, from, to, timeZone }, wait }. wait is the normal waiting time in minutes." },
        { name: "email", type: "string", description: "Where the answer also goes. Without it, the first message asks for an email." },
        { name: "onSend", type: "(message: NewSupportMessage) => Promise<unknown>", description: "Saves a message with its files. Throw an error when it did not work." },
        { name: "onSeen", type: "(talk: string) => void", description: "People saw the answers in this conversation. Save it, and set unread to 0." },
        { name: "onFeedback", type: "(article: string, helped: boolean) => void", description: "People pressed Yes or No under an article." },
        { name: "loading", type: "boolean", default: "true without talks", description: "Shows gray shapes in place of the conversations." },
        { name: "onRetry", type: "() => void", description: "Pass it only when the conversations did not load. The panel then says so, with a “Try again” button." },
        { name: "open", type: "boolean", description: "Whether the panel is open, when you control it." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Whether it starts open." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when people open or close it." },
        { name: "contained", type: "boolean", default: "false", description: "Keeps it inside the nearest box with position relative. Only for samples like this one. In your app, leave it out." },
        { name: "locale", type: "string", default: '"en-US"', description: "How times and numbers are written." },
        { name: "className", type: "string", description: "Goes to the invisible layer that covers the window, such as for another z-index." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter on the button", action: "Opens the panel. The focus goes to the search, or back to the page and the text people left." },
    { keys: "Escape", action: "Clears the search first, then closes the panel. The focus goes back to the button." },
    { keys: "↓ ↑", action: "Moves from the search to the results and back." },
    { keys: "Enter in the search", action: "Opens the best result." },
    { keys: "Enter in a message", action: "Sends it. Shift and Enter makes a new line. On phones, Enter makes a new line." },
  ],
  accessibility: [
    "On a wide screen the panel is a dialog that is not modal, so the page behind it still works. Escape does not close it while people work in the page.",
    "In a small window it is a full sheet and modal: the focus stays inside and the page behind does not scroll.",
    "Back puts the focus on the row or link people came from.",
    "The button says how many new answers there are. A new answer, and a message that was not sent, are read out once.",
    "The button moves away when the keyboard reaches something that it covers.",
    "With less motion, the panel and its pages change at once.",
  ],
  aiNotes: [
    "Put <SupportWidget /> once in the layout of the app, without contained. Do not copy the page around it from the example.",
    "onSend has to save the message on your server. Throw an error when it did not work, and people can send the same message again.",
    "onSend gets an id and a talk id that were made in the browser. Save the message with that id. When people send it again, the id is the same, so it is not saved two times. The first message of a conversation has a talk id that your server does not know yet.",
    "Answers reach the widget through talks: load them again, or listen to your server, and add 1 to unread for each new answer. The widget does not ask your server itself.",
    "The widget says that the answer also comes by email. Send that email, or take the sentence out of support-widget-talk.tsx.",
    "team.wait and team.hours are promises. Take the waiting time from real numbers. There is no list of holidays: change hours for those days.",
    "Text that is not sent is kept in sessionStorage under support-widget until the tab closes. Remove it when people sign out. Pictures that are not sent stay only while the widget is on the page, and are gone after a reload.",
    "Leave about 5rem of room at the end of long pages, so the button does not cover the last row. A toast in the same corner needs another place. For the safe areas of phones, set viewport-fit=cover.",
  ],
  related: ["help-center", "support-inbox", "notification-center", "onboarding-checklist", "ai-side-panel", "feedback-board"],
};

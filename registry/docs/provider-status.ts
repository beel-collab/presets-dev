import type { ComponentDocs } from "./types";

export const providerStatus: ComponentDocs = {
  name: "provider-status",
  whenToUse: [
    "Showing which of the AI services an app depends on work right now, how fast they answer and what is wrong.",
    "A settings page or an internal page where people choose another model when one is down.",
  ],
  whenNotToUse: [
    "A public status page for your own product, with a history of past problems. Use the uptime status block.",
    "Choosing the model for a chat. Use a model picker, and mark the ones that are down there.",
    "Keys and access for the services. Use the provider keys block.",
    "One service. Use a banner when it is down, and nothing when it works.",
  ],
  examples: [
    { title: "Two with trouble", description: "The one that is down is open and says what is going on.", file: "examples/provider-status/basic.tsx" },
    { title: "All well", description: "Only the names and the last 30 days.", file: "examples/provider-status/all-well.tsx" },
  ],
  parts: [
    {
      name: "ProviderStatus",
      props: [
        { name: "providers", type: "Provider[]", description: "{ id, name, models?, icon?, state?, speed?, days, uptime?, problem? }. state is \"slow\" or \"down\". speed is the wait for the first word in milliseconds. uptime goes from 0 to 1." },
        { name: "days", type: "(\"good\" | \"slow\" | \"down\" | null)[]", description: "Part of a provider. One entry for each day, the newest last. null is a day it was not watched." },
        { name: "problem", type: "{ title, updates, href? }", description: "Part of a provider. With it the row can be opened. updates is a list of { at, text }, the newest first, with ISO times." },
        { name: "defaultOpen", type: "string[]", description: "The ids of the rows that are open at first. Without it, the first one that is down." },
        { name: "as", type: "\"h2\" | \"h3\" | \"h4\"", default: "\"h3\"", description: "The heading level that fits the page." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "names", type: "{ good, slow, down, allWell, trouble, days, speed, history, uptime, page, empty }", description: "Your own words, such as for another language. Give only the ones to change." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the rows that can be opened, and the links in them." },
    { keys: "Space or Enter", action: "Opens or closes a row." },
  ],
  accessibility: [
    "Each state has a word, a color and a shape of its own: a check, a triangle and a cross.",
    "In the bars, a slow day is half as high and a day it was down has a gap. Screen readers hear how many days had problems.",
    "The heading says how many services have a problem.",
  ],
  aiNotes: [
    "The piece does not check anything. Measure the services on your server and pass the result.",
    "Do not make up numbers. Leave out speed, uptime or problem when you do not have them.",
    "Give every provider the same number of days, or their bars do not stand below each other.",
    "The times are shown in UTC, so everybody sees the same.",
    "A state of slow or down also needs a problem, or people can not find out more.",
    "To open a row later, give the piece a new key. defaultOpen counts only at first.",
  ],
  related: ["uptime-status", "provider-keys", "model-picker", "status-dot"],
};

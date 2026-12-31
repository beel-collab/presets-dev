import type { ComponentDocs } from "./types";

export const countdown: ComponentDocs = {
  name: "countdown",
  whenToUse: [
    "The time that is left to one real moment helps people decide, such as the start of an event or the last chance to send something today.",
  ],
  whenNotToUse: [
    "To hurry people with an end that is not real, or that starts again on every visit.",
    "The moment is weeks away and nobody waits for it. Write the date.",
    "How long ago something was. Use a time ago.",
    "Something that is loading. Use a progress bar.",
  ],
  examples: [
    { title: "An event", description: "Seconds only show on the last day, so the page stays calm.", file: "examples/countdown/basic.tsx" },
    { title: "In a sentence", description: "The short form, for a banner.", file: "examples/countdown/banner.tsx" },
    { title: "What happens at zero", description: "Press Start and wait eight seconds.", file: "examples/countdown/end.tsx" },
  ],
  parts: [
    {
      name: "Countdown",
      props: [
        { name: "to", type: "Date | string | number", description: "The moment it counts down to. Leave it out while you load it: the space stays empty." },
        { name: "label", type: "string", description: "What starts or ends, such as \"The stream starts in\". Only for screen readers, so write it on the page too." },
        { name: "children", type: "ReactNode", description: "Shown in place of the time when it is over. Needed." },
        { name: "onEnd", type: "() => void", description: "Called once when it reaches zero while the page is open." },
        { name: "seconds", type: "\"auto\" | \"always\" | \"never\"", default: "\"auto\"", description: "auto shows seconds on the last day." },
        { name: "variant", type: "\"default\" | \"inline\"", default: "\"default\"", description: "inline is one short text, such as 3d 4h 12m." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language of the units and the digits." },
        { name: "...props", type: "div props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "It is a timer, so screen readers read the time when people go to it, and stay silent while it runs.",
    "The time that is left is said one hour, ten minutes and one minute before the end. What stands in children is read out when it is over.",
    "With less motion the digits change without turning.",
  ],
  aiNotes: [
    "to is a fixed moment from your server with a time zone, such as \"2027-01-07T10:00:00+01:00\". Never Date.now() plus some hours: it would start again on every visit.",
    "Always say in children what is true after the end, such as “The sale is over”. An empty space or 00:00 tells people nothing.",
    "Do not add your own setInterval. It reads the clock each second, also after the computer slept.",
    "The clock of the reader can be wrong. Let your server decide if a price or a place is still there.",
    "onEnd is not called when the moment was already over at the start. children are shown then too.",
    "Inside a sentence use variant=\"inline\", and only put text or a span in children.",
  ],
  related: ["time-ago", "animated-counter", "progress", "banner"],
};

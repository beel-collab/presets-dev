import type { ComponentDocs } from "./types";

export const pullToRefresh: ComponentDocs = {
  name: "pull-to-refresh",
  whenToUse: [
    "A list on a phone whose new things come at the top, such as orders or messages.",
    "People want to be sure that they see the latest state.",
  ],
  whenNotToUse: [
    "Data that can update by itself. Do that, and show nothing.",
    "Older things at the end of a list. Use pagination.",
    "The whole page. The browser of a phone already does that.",
  ],
  examples: [
    { title: "Payments", description: "On a phone, pull the list down. Everywhere else, press the button.", file: "examples/pull-to-refresh/basic.tsx" },
    { title: "When it fails", description: "The first try has no connection. The list stays, and the next try works.", file: "examples/pull-to-refresh/failure.tsx" },
  ],
  parts: [
    {
      name: "PullToRefresh",
      description: "A bar with the title and the button, and the list below it that scrolls.",
      props: [
        { name: "title", type: "ReactNode", description: "Required. Names the list." },
        { name: "onRefresh", type: "() => Promise<string | void>", description: 'Required. Loads the new things. Return a few words for the result, such as "2 new orders". Let the promise fail when it does not work.' },
        { name: "updated", type: "ReactNode", description: "One line under the title, such as when it was last updated." },
        { name: "labels", type: "{ button, pull, release, loading, done, error }", description: "Replaces some of the words, for another language or a better reason for the failure." },
        { name: "className", type: "string", description: "Give it a height here." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On the button, refreshes." },
    { keys: "Up / Down", action: "Scrolls the list when it has the focus." },
  ],
  accessibility: [
    "The button does the same as the pull, for the mouse, the keyboard and screen readers.",
    "The result and a failure are said by screen readers.",
    "With reduced motion the list jumps to its place. It still follows the finger.",
  ],
  aiNotes: [
    "Give it a height with className, such as h-96 or min-h-0 flex-1. Without one the list has no place to scroll.",
    "onRefresh must return a promise that ends when the new data is there, not before. The spinner follows it.",
    "Do not catch errors inside onRefresh. When the promise fails, the piece says so and keeps the old list.",
    "Put new things at the top of your own list. The piece only calls onRefresh, it does not hold the data.",
    "Do not add a second refresh button. One is always in the bar.",
  ],
  related: ["swipe-actions", "scroll-area", "spinner", "pagination"],
};

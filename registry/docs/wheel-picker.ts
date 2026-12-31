import type { ComponentDocs } from "./types";

export const wheelPicker: ComponentDocs = {
  name: "wheel-picker",
  whenToUse: [
    "People pick a day, a time or a length of time with a thumb, mostly on a phone.",
    "Every wheel has a short list in an order people know, such as hours or months.",
  ],
  whenNotToUse: [
    "People need to see the days of a month. Use a date picker.",
    "They mostly sit at a keyboard. Use a time picker or fields.",
    "Options without an order, or with long names. Use a select.",
  ],
  examples: [
    { title: "A day and a time", description: "Scroll, pull with the mouse, press an option, or type 11.", file: "examples/wheel-picker/basic.tsx" },
    { title: "Date of birth", description: "The days follow the month. From May 31, June goes to the 30th.", file: "examples/wheel-picker/birthday.tsx" },
    { title: "In a drawer", description: "Nothing is saved until people press the button.", file: "examples/wheel-picker/drawer.tsx" },
  ],
  parts: [
    {
      name: "WheelPicker",
      description: "Holds one or more wheels, with one bar behind what is chosen.",
      props: [
        { name: "aria-label", type: "string", description: "What the wheels choose together, such as \"Date of birth\"." },
        { name: "...props", type: "div props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "Wheel",
      props: [
        { name: "label", type: "string", description: "What this wheel chooses, such as \"Hour\". Screen readers say it." },
        { name: "options", type: "(string | number | { value, label })[]", description: "All options, in their order." },
        { name: "value", type: "string | number", description: "The option in the middle." },
        { name: "onValueChange", type: "(value) => void", description: "Called when the wheel stands still on another option." },
        { name: "name", type: "string", description: "The form gets the value under this name." },
        { name: "className", type: "string", description: "Goes on the box of the wheel. Set a width here when the longest option changes." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow", action: "Goes to the option before or after." },
    { keys: "Page Up / Page Down", action: "Goes five options back or on." },
    { keys: "Home / End", action: "Goes to the first or the last option." },
    { keys: "Letters and digits", action: "Goes to the option that starts with them, such as 1 and 1 for 11." },
    { keys: "Tab", action: "Moves to the next wheel." },
  ],
  accessibility: [
    "Each wheel is a list with a name, and screen readers say the chosen option.",
    "It is a real scrolling list, so touch, the mouse wheel and a trackpad work as people are used to.",
    "Every option can also be pressed, so nobody has to drag.",
    "With less motion the options stay flat, and the wheel goes to an option at once.",
  ],
  aiNotes: [
    "Wheel is controlled: keep value in your state and set it in onValueChange. The value must be one of the options.",
    "When one wheel changes the options of another, such as the days of a month, work out a value that is still there. See the date of birth.",
    "Leave out what people cannot choose, such as hours that are over. There is no disabled option.",
    "Days in the options need a real first day. Work it out in the browser or on your server for the reader, not while a static page is built.",
    "Do not put more than about 200 options in a wheel. Nobody wants to turn that far.",
    "The wheels are 17.5rem high. Do not make them smaller with a height on the outside: the chosen row would leave the middle.",
  ],
  related: ["date-picker", "time-picker", "date-time-picker", "select", "drawer"],
};

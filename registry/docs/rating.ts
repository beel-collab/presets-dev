import type { ComponentDocs } from "./types";

export const rating: ComponentDocs = {
  name: "rating",
  whenToUse: ["Asking for an opinion in stars.", "Showing the average score of a product or a place."],
  whenNotToUse: [
    "Yes or no. Use two buttons or a segmented control.",
    "A number that is not an opinion, such as a volume. Use a slider or a number field.",
    "Progress. Use a progress bar.",
  ],
  examples: [
    { title: "After a support question", description: "With half stars and a word for each star.", file: "examples/rating/basic.tsx" },
    { title: "Average score", description: "Cannot be changed. The last star is filled to the exact number.", file: "examples/rating/display.tsx" },
    { title: "Can be cleared", file: "examples/rating/clear.tsx" },
  ],
  parts: [
    {
      name: "Rating",
      description: "Stars people can choose.",
      props: [
        { name: "defaultValue", type: "number | null", default: "null", description: "The stars chosen first." },
        { name: "value", type: "number | null", description: "The chosen stars, when you control them. null means none." },
        { name: "onValueChange", type: "(value: number | null) => void", description: "Called when the choice changes, and with null when it is cleared." },
        { name: "step", type: "1 | 0.5", default: "1", description: "0.5 also allows half stars." },
        { name: "max", type: "number", default: "5", description: "How many stars there are." },
        { name: "labels", type: "string[]", description: "One word for each star, from worst to best. Shows next to the stars." },
        { name: "required", type: "boolean", default: "false", description: "Stars must be chosen to submit the form. Also removes the clear button." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the stars." },
        { name: "readOnly", type: "boolean", default: "false", description: "People can look, but not change it. For scores, use RatingDisplay." },
      ],
    },
    {
      name: "RatingDisplay",
      description: "A score that cannot be changed.",
      props: [
        { name: "value", type: "number", description: "Any number, such as 4.3." },
        { name: "max", type: "number", default: "5", description: "How many stars there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "How the number is written for screen readers." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the stars, then to the clear button." },
    { keys: "Arrow keys", action: "Choose one step more or less, and stop at the first and the last star." },
    { keys: "1 to 5", action: "Chooses that many stars." },
    { keys: "Backspace, Delete or 0", action: "Clears the choice, unless it is required." },
  ],
  accessibility: [
    "It is a radio group. Each step has a name, such as “3.5 stars, Good”.",
    "Empty stars are outlines and chosen ones are filled, so it does not depend on color.",
    "RatingDisplay is read out as “4.3 out of 5 stars”.",
  ],
  aiNotes: [
    "Name Rating with a FieldLabel inside a Field, or with an aria-label.",
    "The value is null when nothing is chosen, not 0.",
    "RatingDisplay only draws the stars. Write the number and the count of reviews next to it as text.",
    "Change the size with a text size, such as className=\"text-xl\". The stars are as tall as the text.",
    "A form sends the number as text, such as \"3.5\".",
    "labels needs one word for each star, also with half stars.",
  ],
  related: ["segmented-control", "radio-group", "field"],
};

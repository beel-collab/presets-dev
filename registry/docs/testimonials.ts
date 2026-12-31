import type { ComponentDocs } from "./types";

export const testimonials: ComponentDocs = {
  name: "testimonials",
  whenToUse: [
    "Showing what real customers say.",
  ],
  whenNotToUse: [
    "You have no real quotes yet. Leave it out until you do.",
  ],
  examples: [
    { title: "With pictures", description: "A picture next to each quote, such as a place or the work.", file: "examples/testimonials/basic.tsx" },
    { title: "Only words", file: "examples/testimonials/plain.tsx" },
  ],
  parts: [
    {
      name: "Testimonials",
      description: "The first quote is shown larger. With a picture it takes the whole width, without one it stands next to all the others. With no quotes it shows nothing.",
      props: [
        { name: "testimonials", type: "Testimonial[]", description: "Each one: { quote, name, role, photo?, picture? }. photo is a small round one of the person. picture is { src, alt } and fills one side of the card. Write the quote without quotation marks. Required." },
        { name: "title", type: "string", description: "The heading of the section. Required." },
        { name: "color", type: '"brand" | "gray" | "orange"', default: '"brand"', description: "The ground of the first quote. brand is a soft shade of your primary color." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "Each quote is a real blockquote, linked to the person who said it.",
    "The initials are decoration, so screen readers skip them.",
  ],
  aiNotes: [
    "Never invent quotes or people. Those in the example are made up. Ask the user for real ones, used with permission, or leave this block out.",
    "Put the strongest quote first. Quotes with a number or a day in them are believed more easily.",
    "Give every quote a picture, or none. Show the person only when it really is that person. The place, the work or the product works well too.",
    "The layout looks best with three or four quotes.",
  ],
  related: ["logos", "card"],
};

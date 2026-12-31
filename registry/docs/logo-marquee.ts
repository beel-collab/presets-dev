import type { ComponentDocs } from "./types";

export const logoMarquee: ComponentDocs = {
  name: "logo-marquee",
  whenToUse: ["Showing more customer names than fit in one row, usually below the hero."],
  whenNotToUse: ["Up to six names. Use the logos block, which shows all of them at once and stands still.", "Something people have to read or press."],
  examples: [{ title: "Logo marquee", description: "Point at the row, or press the button, and it slows down to a stop.", file: "examples/logo-marquee/basic.tsx" }],
  parts: [
    {
      name: "LogoMarquee",
      description: "The row fills the width, also with a few names. With no companies it shows nothing.",
      props: [
        { name: "companies", type: "MarqueeCompany[]", description: "Each one: { name, look?, mark?, logo? }. look is classes for the name, mark the path of a 24 × 24 filled icon, and logo a picture shown instead. Required." },
        { name: "title", type: "string", description: "The small line above the names. Required." },
        { name: "secondsPerName", type: "number", default: "6", description: "A higher number moves the row more slowly." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the button that stops the row." },
    { keys: "Enter / Space", action: "Stops the row, or lets it move again." },
  ],
  accessibility: [
    "The button stops the row for good. Pointing at the row stops it only while the pointer is there.",
    "With reduced motion there is no movement. All names show as a still list on several lines.",
    "Screen readers hear each name once.",
  ],
  aiNotes: [
    "Never show a company as a customer that has not agreed. The example shows tools that an app works with.",
    "Keep the pause button. Without it, the page fails the accessibility rules for moving content.",
    "For logos from files, set logo to an img with the company name as alt text and a height of about 24 pixels. Use one color for all of them.",
    "Do not remove the second Names. It is the copy that makes the row endless.",
    "Do not add links or buttons to the names. They move, and the copy would hold them twice.",
  ],
  related: ["logos", "testimonials", "hero"],
};

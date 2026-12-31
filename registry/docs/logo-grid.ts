import type { ComponentDocs } from "./types";

export const logoGrid: ComponentDocs = {
  name: "logo-grid",
  whenToUse: ["Customer logos that lead to their stories.", "Four to twelve logos, or integrations and partners, in a quiet grid."],
  whenNotToUse: [
    "One quiet row of logos with a line above it, as a finished page section. Use logos.",
    "More logos than fit, in a moving row. Use a logo marquee.",
    "Companies that have not agreed to be shown.",
  ],
  examples: [
    { title: "Logos with a story", description: "Point at one. The lines light up, and the link shows.", file: "examples/logo-grid/basic.tsx" },
    { title: "Without links, and a row that is not full", file: "examples/logo-grid/still.tsx" },
  ],
  parts: [
    {
      name: "LogoGrid",
      description: "It takes all other props of a list, such as aria-label. A text color in className colors logos that use currentColor.",
      props: [
        {
          name: "logos",
          type: "{ name: string; logo?: ReactNode; href?: string }[]",
          description: "logo is an img or svg with the name as its text. Without it the name shows. href makes the whole cell a link.",
        },
        { name: "columns", type: "2 | 3 | 4 | 5", default: "4 or 3", description: "How many stand in a row when there is room. It is 4 when that fills all rows, else 3. A phone always shows two." },
        { name: "linkLabel", type: "string", default: '"Read the story"', description: "Shows under a logo with a link." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the next logo with a link and shows its label." },
    { keys: "Enter", action: "Opens the link." },
  ],
  accessibility: ["The logos are a list. A link is named by its logo and the label.", "On a touch screen the label always shows.", "The light behind the pointer is only decoration."],
  aiNotes: [
    "Never invent customers or show a company as a customer that has not agreed. The example shows tools that an app works with. Ask the user for the real list, or leave this out.",
    "Give every logo the same height, 32 to 40 pixels, and cut away the empty space around it.",
    "Draw svg logos with currentColor, so they can be seen in light and in dark.",
    "An img needs the company name as alt text. An svg needs role img and an aria-label.",
    "Links go to a page about the customer on your own site, not to the home page of the customer.",
  ],
  related: ["logos", "logo-marquee", "testimonials"],
};

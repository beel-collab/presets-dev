import type { ComponentDocs } from "./types";

export const statsBand: ComponentDocs = {
  name: "stats-band",
  whenToUse: ["Two to four numbers on a website that show how well something works.", "Numbers that you can back up with real data."],
  whenNotToUse: [
    "Numbers inside an app that change every day. Use stat card.",
    "Numbers you cannot prove. Use testimonials, or leave the section out.",
  ],
  examples: [
    { title: "Stats band", description: "Scroll it into view to see the numbers count.", file: "examples/stats-band/basic.tsx" },
    { title: "Plain", description: "Only the numbers, large, next to the title.", file: "examples/stats-band/plain.tsx" },
    { title: "Divided", description: "One quiet row with thin lines. The pictures stay.", file: "examples/stats-band/divided.tsx" },
  ],
  parts: [
    {
      name: "StatsBand",
      description: "The number and its picture count together. A picture is optional.",
      props: [
        { name: "stats", type: "Stat[]", description: "Each one: { value, label, proof, decimals?, suffix?, picture?, tone? }. tone is green, blue, purple or yellow. Required." },
        { name: "title", type: "string", description: "The heading of the section. Required." },
        { name: "text", type: "string", description: "A sentence below the heading." },
        { name: "layout", type: '"cards" | "plain" | "divided"', default: '"cards"', description: "Colored boxes, only large numbers next to the title, or one row with thin lines. plain shows no pictures." },
        { name: "locale", type: "string", default: "en", description: "The language the numbers are written in." },
      ],
    },
    {
      name: "StatPicture",
      description: "The picture above a number. It is one of these four.",
      props: [
        { name: "dots", type: '{ type: "dots" }', description: "One hundred dots. The value says how many are filled, so use it for a percentage." },
        { name: "columns", type: '{ type: "columns"; counts: number[]; step: number }', description: "How many fall in each step, such as orders per 15 minutes. The columns up to the value are filled." },
        { name: "line", type: '{ type: "line"; values: number[] }', description: "How the number grew, oldest first. The last one has to be the value." },
        { name: "bars", type: '{ type: "bars"; shares: number[]; names?: string[] }', description: "Shares of 100, such as five stars, four stars, and so on. The names stand in front of the bars, best one or two letters each." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "Screen readers hear the final number, never the counting.",
    "The pictures are hidden from screen readers. The text below each number says the same thing.",
    "With reduced motion, the final numbers show at once.",
  ],
  aiNotes: [
    "On a page with many colors or photos, take plain or divided. Use cards when this is the only colored part.",
    "The numbers in the example are made up. Pass real ones, and say in proof what they were counted from.",
    "Change the picture together with the number, so both say the same thing.",
    "The proof is your own text. Update it when the number changes.",
    "The numbers count once, when they come into view. If they are on the screen when the page loads, they stay still.",
  ],
  related: ["stat-card", "sparkline", "testimonials", "hero"],
};

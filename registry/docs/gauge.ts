import type { ComponentDocs } from "./types";

export const gauge: ComponentDocs = {
  name: "gauge",
  whenToUse: ["Showing where one number is in a known range, such as a score from 0 to 100 or how full a disk is.", "When it matters if the number is low, normal or high, or how far it is from a target."],
  whenNotToUse: [
    "A number without a fixed lowest and highest value, such as revenue. Use a stat card.",
    "How a number changed. Use a line chart or a sparkline.",
    "Something that is loading or running right now. This is a measurement, not progress.",
  ],
  examples: [
    { title: "Page speed", description: "Pick another page and the ring moves to its score. The word under the number says what it means.", file: "examples/gauge/score.tsx" },
    { title: "As a bar", description: "Needs less height and has room to name every zone.", file: "examples/gauge/bar.tsx" },
    { title: "Without zones", description: "The second one has no number yet.", file: "examples/gauge/plain.tsx" },
  ],
  parts: [
    {
      name: "Gauge",
      props: [
        { name: "label", type: "string", description: "What is measured. Needed for screen readers. It is not visible, so add a title too." },
        { name: "value", type: "number | null", description: "The number. Use null when there is none yet." },
        { name: "min / max", type: "number", default: "0 / 100", description: "The range. A value outside it fills or empties the gauge, and the text still shows the real number." },
        { name: "variant", type: "\"arc\" | \"bar\"", default: "\"arc\"", description: "A half circle, or a bar as wide as its container." },
        { name: "zones", type: "{ name, upTo?, tone? }[]", description: "Named parts of the range, from low to high. upTo is the last number that still belongs to the zone. tone is \"good\", \"warning\" or \"bad\" and sets its color." },
        { name: "target", type: "number", description: "Draws a mark at the number to reach or to stay under, with its name and number beside it." },
        { name: "targetLabel", type: "string", default: "\"Target\"", description: "The word before the target number, such as \"Goal\" or \"Limit\"." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"percent\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "className", type: "string", description: "The arc is w-56, or w-76 with a target, because its name needs room. The bar fills its container." },
      ],
    },
  ],
  keyboard: [],
  accessibility: ["It has the role meter. Screen readers say the number, the name of its zone and the target.", "The zone the number is in is written below it, so nothing depends on its color."],
  aiNotes: [
    "With format percent, pass 0.62 and max 1, not 62 and 100.",
    "Zones and targets are claims about what is good. Take them from the product or ask, do not make them up.",
    "Each zone needs a different name. Only the last one goes without upTo.",
    "Give the zones a tone only when low or high is clearly good or bad. Without it, the gauge is blue.",
    "It does not announce changes. For a live alarm, add your own message with role=\"status\".",
  ],
  related: ["stat-card", "sparkline", "donut-chart"],
};

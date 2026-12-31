import type { ComponentDocs } from "./types";

export const lensSlider: ComponentDocs = {
  name: "lens-slider",
  whenToUse: [
    "A narrow range on a long, fine scale, such as a salary or a temperature.",
    "People need to see both values while they move them, and where known points are.",
  ],
  whenNotToUse: [
    "One value, or a rough range. Use a slider.",
    "People should see how many results they keep. Use a histogram slider.",
    "The exact number matters most. Use two number fields.",
  ],
  examples: [
    { title: "With known points", description: "Drag a handle. The marks around it grow.", file: "examples/lens-slider/basic.tsx" },
    { title: "Half steps", file: "examples/lens-slider/temperature.tsx" },
  ],
  parts: [
    {
      name: "LensSlider",
      props: [
        { name: "label", type: "string", description: "What the scale measures. It stands above, and both handles are named after it." },
        { name: "min / max", type: "number", default: "0 / 100", description: "The two ends of the scale." },
        { name: "step", type: "number", default: "1", description: "The size of one step." },
        { name: "defaultValue", type: "[number, number]", default: "[min, max]", description: "The range it starts with." },
        { name: "value", type: "[number, number]", description: "The range, when you control it." },
        { name: "onValueChange", type: "(value) => void", description: "Called on every change, also many times during a drag." },
        { name: "onValueCommitted", type: "(value) => void", description: "Called once, when people let go or press a key. Use it to search or save." },
        { name: "points", type: "{ value, label }[]", description: "Places on the scale that help people choose. Those inside the range are darker." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How the numbers are written and read out, such as money." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language used for the numbers." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and blocks changes." },
        { name: "...props", type: "Base UI Slider.Root props", description: "Everything else is passed through, such as name and minStepsBetweenValues." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Move by one step." },
    { keys: "Shift + arrow, Page Up / Page Down", action: "Move by a large step." },
    { keys: "Home / End", action: "Go to the end of the scale, or to the other handle." },
    { keys: "Tab", action: "Moves between the two handles." },
  ],
  accessibility: [
    "Each handle is a real range input with its own name.",
    "On a known point, screen readers hear its name after the number.",
    "The values stand in the page all the time, not only while a handle moves.",
  ],
  aiNotes: [
    "Always two values. For one value, use the slider.",
    "Keep points to three or four with one or two words, and not close together. Their names do not move apart.",
    "The marks are only a picture of the scale. They are not steps: set step for that.",
    "Show numbers short, such as notation: \"compact\" for €74K. Two values that would touch are written as one.",
    "Search or save in onValueCommitted, not in onValueChange.",
  ],
  related: ["slider", "histogram-slider", "scrub-input", "number-field"],
};

import type { ComponentDocs } from "./types";

export const regionMap: ComponentDocs = {
  name: "region-map",
  whenToUse: ["One number for each country, state, district or sales area, when it matters what is next to what.", "The states of the USA and the countries of Europe. Both maps are part of it.", "Small regions that disappear on a real map. As equal tiles, every region has the same size."],
  whenNotToUse: [
    "Addresses, streets or routes. Use a street map.",
    "Regions people do not know by their place. Use a bar chart, sorted from high to low.",
    "Parts that add up to a whole. Use a treemap.",
    "Days and weeks. Use an activity heatmap.",
    "Numbers split in two or more ways at once. Use the pivot table.",
  ],
  examples: [
    {
      title: "States of the USA",
      description: "Press two states to compare them, or press a step of the scale to see only its states.",
      file: "examples/region-map/basic.tsx",
    },
    { title: "Countries of Europe", description: "The land around them is gray and cannot be pressed.", file: "examples/region-map/europe.tsx" },
    { title: "Equal tiles", description: "Small countries are as easy to see and to press as large ones. This map is a drawing in text.", file: "examples/region-map/tiles.tsx" },
  ],
  parts: [
    {
      name: "RegionMap",
      props: [
        { name: "map", type: "MapShapes | string", description: "usa from region-map-usa.ts, europe from region-map-europe.ts, or your own borders as SVG paths. For equal tiles, a drawing in text: one line for each row, a short code for each tile, and a dot for an empty place, with spaces between them." },
        { name: "regions", type: "Region[]", description: "Leave it out while you load. The code from the map, the full name, and values with one number for each measure. Use null when there is none." },
        { name: "measures", type: "Measure[]", description: "What the numbers are: a name, and format when they are not whole numbers. apart says how two regions differ, such as \"waits {amount} longer than\". max is the highest number there can be, such as 5 for a rating, so a full bar means 5. Two or three fit best." },
        { name: "picked", type: "string[]", default: "none", description: "The codes of up to two regions that are chosen at first." },
        { name: "title", type: "string", description: "The name at the top." },
        { name: "loading", type: "boolean", default: "false", description: "Shows the map in gray, also when regions are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the numbers and the order of names." },
      ],
    },
    { name: "readMap", description: "In region-map-layout.ts. Turns the drawing into tiles. Use it to check a new map." },
    { name: "stepsOf", description: "In region-map-layout.ts. Makes up to five steps with about the same number of regions in each." },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes to the map, to each step of the scale, and to the list. The map and the list are one stop each." },
    { keys: "Arrow keys", action: "On the map: the next region in that direction. In the list: the next row." },
    { keys: "Home and End", action: "In the list: the first and the last region." },
    { keys: "Enter or Space", action: "On a region or a row: chooses it, or takes it back. On the scale: shows only this step." },
  ],
  accessibility: [
    "Every region is a button with the full name and the number. The list has the same regions as text, from high to low, with their place and a bar.",
    "The chosen regions have the letters A and B, on the map and in the list. The second one has stripes in the comparison.",
    "A region without a number has stripes and says so.",
    "What was chosen, and what the scale shows, is read out.",
    "Numbers inside the tiles are left out when the map is small. The list always has them.",
  ],
  aiNotes: [
    "Import only the map you use: import { usa } from \"@/components/presets/region-map-usa\". Delete the file of the other one. The codes are the usual two letters, such as CA or DE.",
    "For another country, make a file like region-map-usa.ts: width, height, and for each region its code, its outline as an SVG path, and its middle as x and y. Take the borders from a free source such as Natural Earth. Never draw borders from memory.",
    "Tiny regions, such as Rhode Island or Luxembourg, are hard to press on a real map. The list beside it has them too. When they matter most, use tiles.",
    "To make a map of tiles, draw it: every line is a row, codes are separated by spaces, and a dot is an empty place. Put each region roughly where it lies, and give up exact borders to keep neighbors close.",
    "A code may stand in the map only once, and codes have two to four letters. More than about ten columns get too small to press on a phone.",
    "A region that is not on the map is only in the list. A code without a region has no number and cannot be chosen.",
    "Use rates, such as orders for each customer, when regions have very different sizes. A map of totals often only shows where many people live.",
    "The map has five shades of one color, and the list has the exact numbers. Do not add a second color for low numbers.",
    "The steps are not even: each has about the same number of regions. The label below a step is where it starts.",
    "The third press takes the place of B, and A stays. Change it in pick in region-map.tsx.",
    "Pressing chooses regions to compare. For a map where one press opens a page, replace pick.",
  ],
  related: ["activity-heatmap", "treemap", "pivot-table", "bar-chart", "metric-explorer"],
};

import type { ComponentDocs } from "./types";

export const flowDiagram: ComponentDocs = {
  name: "flow-diagram",
  whenToUse: ["Showing how systems or steps are connected, and where something moves, waits or is stuck right now.", "A status page, an integration page or the overview of an automation with about three to fifteen boxes."],
  whenNotToUse: ["People should build or change the steps. Use the workflow builder.", "How much goes each way is the point. Use the sankey chart.", "Steps one after another without branches. Use the timeline or the stepper."],
  examples: [
    { title: "Deployments", description: "Lines move only where something really moves. Point at a box to see only its way.", file: "examples/flow-diagram/basic.tsx" },
    { title: "Boxes to press", description: "With a line that leads back, and one that goes past the other boxes.", file: "examples/flow-diagram/choose.tsx" },
  ],
  parts: [
    {
      name: "FlowDiagram",
      props: [
        { name: "label", type: "string", description: "What it shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "nodes", type: "{ id, label, detail?, icon?, failed? }[]", description: "The boxes. The order decides who stands on top in the first column. detail is one short line, and says why when failed is on." },
        { name: "links", type: "{ from, to, state?, label? }[]", description: "The lines, with the ids of the boxes. state is \"moving\", \"idle\" or \"failed\", and starts as \"idle\". label is a few letters on the line, such as \"42/min\"." },
        { name: "selected", type: "string", description: "The id of the box that is open somewhere else on the page." },
        { name: "onSelect", type: "(id: string) => void", description: "Makes the boxes buttons. Without it, they are only text." },
        { name: "names", type: "{ from?, to?, now?, moving?, idle?, failed?, waits? }", description: "Your own words for screen readers, such as for another language." },
      ],
    },
    { name: "layoutFlow", description: "Finds the places of the boxes and lines. In flow-diagram-layout.ts, without React." },
  ],
  keyboard: [
    { keys: "Tab", action: "With onSelect, moves through the boxes and shows the way of each." },
    { keys: "Enter / Space", action: "Chooses the box." },
  ],
  accessibility: [
    "The boxes are a list, and a hidden table says for each line where it goes and what happens on it.",
    "A moving line is solid, an idle one is dashed, and a stopped one has a cross, so color is never the only sign.",
    "With reduced motion, the lines stand still and keep their look.",
  ],
  aiNotes: [
    "There are no positions to set. The columns follow from the links, and on small screens the flow goes from top to bottom.",
    "Use moving only when something really moves at this moment. When your data stops, set the line back to idle.",
    "from and to are ids, not labels. A link with an unknown id is left out.",
    "Keep label under about 8 letters. The space between the boxes grows with it.",
    "It does not scroll or zoom like a canvas. Above about 15 boxes, show one part at a time.",
    "A link back to an earlier box is drawn around the others. That is fine for one or two, not for many.",
  ],
  related: ["workflow-builder", "sankey-chart", "agent-team", "timeline"],
};

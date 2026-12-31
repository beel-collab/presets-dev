import type { ComponentDocs } from "./types";

export const liveCursors: ComponentDocs = {
  name: "live-cursors",
  whenToUse: ["Documents, boards and plans that several people have open at the same time.", "An agent that works on a page while people watch."],
  whenNotToUse: ["Only showing who is here. Use an avatar group.", "Pages where nobody talks about the same thing at the same time."],
  examples: [
    { title: "People and an agent", description: "Press a face to follow that person, or hide all pointers.", file: "examples/live-cursors/basic.tsx" },
    { title: "Your own pointer", description: "What you do on the left arrives on the right, on the same words, though the lines break differently.", file: "examples/live-cursors/own.tsx" },
  ],
  parts: [
    {
      name: "LiveCursors",
      description: "Holds who is here. Put the bar and the area inside.",
      props: [
        { name: "people", type: "LivePerson[]", description: "Everybody else: id, name, src, agent, doing, point and selection." },
        { name: "onFollowChange", type: "(id: string | undefined) => void", description: "Called when people start or stop to follow someone." },
      ],
    },
    {
      name: "LiveCursorsArea",
      description: "The page the others point at. Give its parts a data-live name.",
      props: [
        { name: "onPointChange", type: "(point: LivePoint | null) => void", description: "Your own pointer, at most 20 times a second. Null when it leaves. Send it to the others." },
        { name: "onSelectionChange", type: "(selection: LiveSelection | null) => void", description: "The words you selected. Send them to the others." },
        { name: "...props", type: 'ComponentProps<"div">', description: "Everything else is passed through." },
      ],
    },
    {
      name: "LiveCursorsBar",
      description: "The faces, and the button that hides all pointers.",
      props: [{ name: "max", type: "number", default: "5", description: "How many faces to show before the number." }],
    },
    {
      name: "LivePoint",
      description: "A type. A place that is right on every screen size.",
      props: [
        { name: "on", type: "string", description: "The data-live name of the element. Without it the point counts from the whole area." },
        { name: "x, y", type: "number", description: "Shares of the width and height of that element, from 0 to 1." },
      ],
    },
    {
      name: "LiveSelection",
      description: "A type. Selected words.",
      props: [
        { name: "on", type: "string", description: "The data-live name of the element." },
        { name: "from, to", type: "number", description: "Letters in the text of that element." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes to the faces and the button that hides the pointers." },
    { keys: "Enter or Space", action: "Follows that person, or stops." },
  ],
  accessibility: [
    "Pointers are hidden from screen readers, because they move all the time. The bar has the names and what an agent does.",
    "Names stand next to the pointers, so nobody has to know the colors. Agents have a star too.",
    "With less motion pointers jump to their place.",
    "Following ends as soon as people scroll, press or touch.",
  ],
  aiNotes: [
    "Give every paragraph, card or cell a data-live name that is the same for everybody, such as its id. Without it pointers stand on the wrong words on other screens.",
    "Do not send pixels. Send the point and the selection exactly as the area gives them.",
    "Leave yourself out of people.",
    "Send points over a socket, not with a request for each one, and do not save them.",
    "Take people out of the list when their connection ends, or their pointer stays forever.",
    "An agent moves its point to the element it works on before it changes it, and says it in doing with two to four words.",
    "The colors come from the names, the same as in Avatar.",
  ],
  related: ["avatar-group", "comments", "agent-status", "text-editor"],
};

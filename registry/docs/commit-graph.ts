import type { ComponentDocs } from "./types";

export const commitGraph: ComponentDocs = {
  name: "commit-graph",
  whenToUse: ["Showing the history of a code project with its branches and merges.", "Any list where things split and come together again, such as versions of a document."],
  whenNotToUse: ["A history without branches. Use the timeline.", "What changed inside a file. Use the code diff."],
  examples: [
    { title: "Changes of an app", description: "Point at a change to follow its branch. The arrow keys go through the list.", file: "examples/commit-graph/basic.tsx" },
    { title: "Only to read", description: "Without onSelect, and with a merge of three branches.", file: "examples/commit-graph/plain.tsx" },
  ],
  parts: [
    {
      name: "CommitGraph",
      props: [
        { name: "label", type: "string", description: "What the list is, for screen readers." },
        { name: "commits", type: "{ id, title, parents, author?, time?, branches?, tags? }[]", description: "The changes, newest first. parents are the ids of the changes before it. time is a text or a TimeAgo." },
        { name: "trunk", type: "string", default: "\"main\"", description: "The branch that always runs down the left side." },
        { name: "selected", type: "string", description: "The id of the change that is open somewhere else on the page." },
        { name: "onSelect", type: "(id: string) => void", description: "Lets people choose a change. Without it, the list is only text." },
        { name: "names", type: "{ joins?, more?, tag?, empty? }", description: "Your own words, such as for another language. joins is a function that gets the title of what was merged." },
      ],
    },
    { name: "getLanes", description: "Works out which lane each change is in. In commit-graph-lanes.ts, without React." },
  ],
  keyboard: [
    { keys: "Tab", action: "With onSelect, moves to the chosen change." },
    { keys: "Up / Down arrow", action: "Moves to the change above or below." },
    { keys: "Home / End", action: "Moves to the first or last change." },
    { keys: "Enter / Space", action: "Chooses the change." },
  ],
  accessibility: ["It is a real list. The drawing is hidden from screen readers, and a merge says in words what it brings in.", "A merge is a ring and other changes are full dots.", "Each branch has its own lane, so it can be followed without its color."],
  aiNotes: [
    "git log --all --date-order --format=%H%x09%P%x09%an%x09%s gives you ids, parents, names and titles in the right order.",
    "Newest first, and never a change after its parents. Sort by date only when that holds, or lines run upward.",
    "The first parent of a merge has to be the branch it went into, as git gives it.",
    "Pass whole hashes in id and parents. It shows seven letters, but compares the whole text.",
    "A parent that is not in the list is fine. Its line fades out at the bottom, so add your button to load more below.",
    "All rows are drawn. Load about a hundred at a time.",
  ],
  related: ["timeline", "code-diff", "code-review", "changelog"],
};

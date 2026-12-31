import type { ComponentDocs } from "./types";

export const callSummary: ComponentDocs = {
  name: "call-summary",
  whenToUse: [
    "The page after a meeting or a call, where people see what was decided and who does what.",
    "An AI wrote a summary, and people have to be able to check each point against what was really said.",
  ],
  whenNotToUse: [
    "What AI agents did, and how long it took. Use agent-timeline.",
    "A talk that is still going on, in writing. Use chat-thread or the conversation screen.",
    "A list of tasks without a call behind it. Use checklist.",
    "What happened on which day. Use timeline.",
  ],
  examples: [
    {
      title: "Call summary",
      description: "Press a decision or a task: the line jumps to that moment, and the words that prove it light up.",
      file: "examples/call-summary/basic.tsx",
    },
  ],
  parts: [
    {
      name: "CallSummary",
      props: [
        { name: "call", type: "Call", description: "title, at (ISO string), seconds, people as { id, name, src? } and turns." },
        { name: "summary", type: "string", description: "Two or three sentences. Leave it out while the AI writes." },
        { name: "points", type: "CallPoint[]", description: "Decisions, tasks and open questions. Leave it out while the AI writes." },
        { name: "recording", type: "string", description: "The address of the sound file. Without it, the player moves through the words and says that there is no sound." },
        { name: "defaultPoint", type: "string", description: "The id of a point to start at, such as from a link in an email." },
        { name: "onTaskChange", type: "(task: CallPoint) => Promise<unknown>", description: "Saves a new owner, or that a task is done. Throw an error when it did not work: the task goes back and says so." },
        { name: "writing", type: "boolean", default: "false", description: "The AI still writes the summary. It also shows when summary or points are missing. The transcript is already there." },
        { name: "onRetry", type: "() => void", description: "Pass it only when the summary could not be written. It adds a “Try again” button." },
        { name: "locale", type: "string", default: '"en-US"', description: "How days are written." },
        { name: "className", type: "string", description: "Changes the outer box." },
      ],
    },
    {
      name: "CallPoint",
      description: "One decision, task or open question. Data, not a component.",
      props: [
        { name: "id, kind, text", type: "string", description: "kind is decision, task or question." },
        { name: "turn", type: "string", description: "The id of the turn in which it was said." },
        { name: "quote", type: "string", description: "The exact words in that turn that prove it. They light up." },
        { name: "owner, due, isDone", type: "string, string, boolean", description: 'Only for tasks. owner is the id of a person, due a day such as "2026-12-23".' },
      ],
    },
    {
      name: "Turn",
      description: "What one person said, until somebody else spoke.",
      props: [
        { name: "id, speaker, text", type: "string", description: "speaker is the id of a person." },
        { name: "from, to", type: "number", description: "In seconds from the start of the recording." },
      ],
    },
  ],
  keyboard: [
    { keys: "Left / Right arrow", action: "On the bar: 5 seconds back or on." },
    { keys: "Page up / Page down", action: "On the bar: 30 seconds on or back." },
    { keys: "Home / End", action: "On the bar: to the start or the end." },
    { keys: "Enter or Space", action: "On a point or a turn: goes to that moment. On the play button: plays or stops." },
  ],
  accessibility: [
    "The bar is a slider. It says the time and who speaks.",
    "After a press on a point, the words that were said are read out. The focus stays on the point, so people can go on to the next one. On phones the transcript takes the screen, and the focus goes to that turn.",
    "Decisions, tasks and open questions differ by shape and by word, not only by color. Each person has a row with a name.",
    "While it plays, the text follows. It stops following when people scroll, and a button goes back.",
    "With reduced motion the line and the text jump.",
  ],
  aiNotes: [
    "No recording is connected. Pass recording with the address of your file. The server has to allow parts of a file (range requests), or jumping does not work in every browser.",
    "Changes of one task reach onTaskChange one after the other. When you pass other points, they take the place of the ones on the screen.",
    "Let your model answer with the id of the turn and the exact words for each point, and check on your server that the quote is in that turn. Drop points without a proof.",
    "Join what one person says in a row into one turn. Very short turns make the bar hard to read.",
    "seconds has to be the length of the recording. All places in the bar come from it.",
    "Recordings and transcripts are private. Give out addresses that end after some minutes, and check who may open the page.",
    "The shares are how long each person spoke, and always add up to 100%. They are not a score for people.",
    "On phones the bar sticks to the top. A parent with overflow hidden stops that.",
  ],
  related: ["agent-timeline", "conversation", "checklist", "comments", "document-reader"],
};

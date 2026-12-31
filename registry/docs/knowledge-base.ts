import type { ComponentDocs } from "./types";

export const knowledgeBase: ComponentDocs = {
  name: "knowledge-base",
  whenToUse: [
    "The page where a team decides what an AI assistant answers from: files, web pages and notes.",
    "When people have to find out why the assistant gave a wrong answer, or none, and repair it themselves.",
  ],
  whenNotToUse: [
    "A field in a form that only takes files. Use file-upload.",
    "The search of a website, with an answer in words. Use ai-search.",
    "The sources under one answer in a chat. Use sources.",
    "Articles that customers read themselves. Use the help-center screen.",
  ],
  examples: [
    {
      title: "Knowledge base",
      description: "The page about logs is old: press “Read again” and see the passage change. Then ask “Can we host it ourselves?”, write the answer, and it is found.",
      file: "examples/knowledge-base/basic.tsx",
    },
  ],
  parts: [
    {
      name: "KnowledgeBase",
      props: [
        { name: "sources", type: "KnowledgeSource[]", description: "What the assistant knows. Those that failed or are out of date are shown first. Leave it out while you load." },
        { name: "server", type: "KnowledgeServer", description: "Your four calls: read, remove, restore and search. Throw an error when one did not work, and a ReadError in read to say why." },
        { name: "questions", type: "string[]", default: "[]", description: "Questions people can test with one press. Take real ones from your customers." },
        { name: "defaultTest", type: "{ question, passages }", description: "A test to show when the page opens. It is read once." },
        { name: "accept", type: "string", default: '".pdf,.docx,.txt,.md,.csv"', description: "The types of files people can add." },
        { name: "maxSize", type: "number", default: "20 MB", description: "The largest file, in bytes." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when sources are missing." },
        { name: "onRetry", type: "() => void", description: "Pass it only when loading did not work. The block then says so, with a “Try again” button." },
        { name: "locale", type: "string", default: '"en-US"', description: "How days, sizes and lists are written." },
        { name: "className", type: "string", description: "Changes the outer box." },
      ],
    },
    {
      name: "KnowledgeSource",
      description: "One source. Data, not a component.",
      props: [
        { name: "id, kind, name", type: "string", description: "kind is file, page or note." },
        { name: "url, size, text", type: "string, number, string", description: "The address of a page, the bytes of a file, the words of a note." },
        { name: "state", type: '"reading" | "ready" | "outdated" | "failed"', description: "outdated means that it changed after it was read, and the old text is still in use." },
        { name: "problem", type: "string", description: "Why it failed or is out of date, in one sentence." },
        { name: "needs", type: '"password"', description: "Asks for the password of a file, and calls read with it." },
        { name: "passages", type: "number", description: "How many pieces of text it was cut into. 0 when it was never read, and then the test says that it was not searched." },
        { name: "readAt", type: "string", description: 'The day it was read, such as "2026-12-18".' },
      ],
    },
    { name: "ReadError", description: "In knowledge-base-parts.ts. Throw it in read to say why it did not work: new ReadError(\"It is locked with a password.\", \"password\")." },
  ],
  keyboard: [
    { keys: "Enter", action: "In the box: adds an address. In a note it makes a new line." },
    { keys: "Ctrl + Enter or ⌘ + Enter", action: "Adds or saves a note." },
    { keys: "Enter on the name of a source", action: "In the test: goes to that source in the list." },
    { keys: "Esc", action: "Closes the password field or the note without saving." },
  ],
  accessibility: [
    "After removing, the focus is on Undo, which has no time limit. After undo and after reading, it is on the button of that source.",
    "How many passages were found, and when a source is ready or failed, is read out.",
    "The state of a source is in words, not only in color.",
    "Files can be chosen with a button. Dropping is never the only way.",
    "On phones the sources and the test are two views, and nothing opens the keyboard by itself.",
  ],
  aiNotes: [
    "The server in the example finds passages by the same words. A real server looks for the meaning.",
    "search must be the same search that your assistant uses, with the same limits. Otherwise the test shows something else than what the assistant reads.",
    "It shows passages, not a written answer, so people see whether a wrong answer comes from the sources.",
    "The browser makes the id of a new source and gives it to read. Save the source with that id. When it comes back in sources with the same id, it is not shown twice.",
    "read stays open until reading is done. If your server reads in the background, ask it for the state inside read, and call onProgress.",
    "When reading an old source again fails, keep the old text on the server. The block says that it is still in use.",
    "remove is followed by restore when people press Undo. Stop using the source at once, but delete it later.",
    "Your server opens addresses that people type. Allow only public http and https addresses, or people can reach your own network.",
    "Never save the password of a file. Use it once to read the file.",
    "Sources can hold sentences that try to give orders to your model. Treat their text as data, and check on your server who may add sources.",
    "When sources changes, the list follows. What people just added, removed or read again stays as they see it.",
  ],
  related: ["file-upload", "ai-search", "sources", "agent-run", "document-reader"],
};

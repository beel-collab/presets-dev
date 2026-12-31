import type { Commit } from "@/components/presets/commit-graph";

const [lena, owen, paige, sam] = ["Lena Hoff", "Owen Adams", "Paige Nash", "Sam Ortiz"].map((name) => ({ name }));

// Sample content. The app and its people are made up.
export const commits: Commit[] = [
  { id: "c81f0a4be2", title: "Show the cost while a run goes on", parents: ["7be20d95fa"], author: paige, time: "12 min ago", branches: ["run-cost"] },
  { id: "e4490bd17c", title: "Merge tool-retries", parents: ["52a7cf0e81", "9d3b6e24c0"], author: lena, time: "40 min ago", branches: ["main"], tags: ["v3.2"] },
  { id: "9d3b6e24c0", title: "Say how often a tool was tried", parents: ["1f86a0d3b9"], author: owen, time: "1 hour ago", branches: ["tool-retries"] },
  { id: "7be20d95fa", title: "Count the tokens of each step", parents: ["52a7cf0e81"], author: paige, time: "2 hours ago" },
  { id: "52a7cf0e81", title: "Fix the date of runs that end after midnight", parents: ["b07e913f5d"], author: sam, time: "3 hours ago" },
  { id: "1f86a0d3b9", title: "Try a tool again when it does not answer", parents: ["d6c45802ea"], author: owen, time: "5 hours ago" },
  { id: "b07e913f5d", title: "Merge faster-logs", parents: ["d6c45802ea", "a3e81b7c46"], author: lena, time: "Yesterday" },
  { id: "a3e81b7c46", title: "Search the logs by the first letters", parents: ["08d5f2e9b1"], author: sam, time: "Yesterday" },
  { id: "d6c45802ea", title: "Ask before a run is stopped", parents: ["08d5f2e9b1"], author: paige, time: "Yesterday" },
  { id: "08d5f2e9b1", title: "Write prices in the currency of the team", parents: ["f19c7a6034"], author: lena, time: "Dec 22", tags: ["v3.1"] },
];

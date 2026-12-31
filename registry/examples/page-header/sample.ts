// Sample content: a software team that works on a large release.
export const people = [
  { name: "Lena Hoff", note: "Leads the project" },
  { name: "Owen Adams", note: "Platform" },
  { name: "Paige Nash", note: "Docs" },
  { name: "Sam Ortiz", note: "Testing" },
];

export interface Task {
  text: string;
  person: string;
  due: string;
  part: string;
}

export const parts = ["Before the beta", "During the beta", "Before it goes live"];

export const tasks: Task[] = [
  { text: "Choose ten teams for the beta", person: "Sam Ortiz", due: "Apr 2", part: parts[0] },
  { text: "Move agent runs to the new servers", person: "Owen Adams", due: "Apr 7", part: parts[0] },
  { text: "Decide what an agent may do alone", person: "Lena Hoff", due: "Apr 9", part: parts[0] },
  { text: "Write the guide for the first run", person: "Paige Nash", due: "Apr 14", part: parts[0] },
  { text: "Test runs that take a whole night", person: "Sam Ortiz", due: "May 4", part: parts[1] },
  { text: "Collect questions from the ten teams", person: "Paige Nash", due: "May 12", part: parts[1] },
  { text: "Show the cost while a run is going", person: "Owen Adams", due: "May 18", part: parts[1] },
  { text: "Run the load test again", person: "Owen Adams", due: "May 20", part: parts[1] },
  { text: "Set the price for one run", person: "Lena Hoff", due: "Jun 1", part: parts[2] },
  { text: "Try every example in the docs", person: "Sam Ortiz", due: "Jul 6", part: parts[2] },
  { text: "Write the launch post", person: "Lena Hoff", due: "Jul 10", part: parts[2] },
  { text: "Prepare answers for the support team", person: "Paige Nash", due: "Aug 3", part: parts[2] },
];

export const files = [
  ["Release plan, second version.pdf", "2.4 MB"],
  ["Recordings of user talks.zip", "118 MB"],
  ["Load test, results.pdf", "340 KB"],
  ["Security review.pdf", "1.1 MB"],
];

export const updates = [
  ["Lena Hoff", "The new servers are up. Owen moves the first runs on Monday.", "Mar 30"],
  ["Paige Nash", "The security team said yes to the approval step.", "Mar 18"],
];
